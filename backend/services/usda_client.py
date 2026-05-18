"""USDA FoodData Central client — sync requests with retries (avoids flaky async 404 HTML)."""

from __future__ import annotations

import time

import httpx

from utils.config import settings

USDA_BASE = "https://api.nal.usda.gov/fdc/v1"

NUTRIENT_ENERGY_KCAL = 1008
NUTRIENT_PROTEIN = 1003
NUTRIENT_FAT = 1004
NUTRIENT_CARBS = 1005

MAX_RETRIES = 3


class USDAClientError(Exception):
    pass


def _extract_nutrient(nutrients: list[dict], nutrient_id: int, names: tuple[str, ...]) -> float:
    for n in nutrients:
        if n.get("nutrientId") == nutrient_id:
            return float(n.get("value") or 0)
        name = (n.get("nutrientName") or "").lower()
        if any(token in name for token in names):
            return float(n.get("value") or 0)
    return 0.0


def parse_macros_from_food_nutrients(nutrients: list[dict]) -> dict[str, float]:
    return {
        "calories": _extract_nutrient(nutrients, NUTRIENT_ENERGY_KCAL, ("energy", "kcal")),
        "protein_g": _extract_nutrient(nutrients, NUTRIENT_PROTEIN, ("protein",)),
        "fat_g": _extract_nutrient(nutrients, NUTRIENT_FAT, ("fat", "lipid")),
        "carbs_g": _extract_nutrient(nutrients, NUTRIENT_CARBS, ("carbohydrate",)),
    }


def _get_json(client: httpx.Client, path: str, params: dict) -> dict:
    last_error = "Unknown error"

    for attempt in range(MAX_RETRIES):
        response = client.get(
            path,
            params=params,
            headers={"Accept": "application/json"},
            timeout=15.0,
        )

        if response.status_code == 200:
            return response.json()

        if response.status_code == 429:
            raise USDAClientError("USDA rate limit reached (1,000 requests/hour). Try again later.")

        content_type = response.headers.get("content-type", "")
        if "json" in content_type:
            try:
                last_error = response.json().get("message", response.text[:120])
            except Exception:
                last_error = response.text[:120]
        else:
            last_error = "USDA returned an unexpected response. Retrying…"

        if attempt < MAX_RETRIES - 1:
            time.sleep(0.4 * (attempt + 1))
            continue

    raise USDAClientError(
        f"USDA request failed after {MAX_RETRIES} tries ({response.status_code}). "
        f"{last_error} Check your API key in backend/.env and try again."
    )


def fetch_food_detail(client: httpx.Client, fdc_id: int) -> dict:
    return _get_json(
        client,
        f"{USDA_BASE}/food/{fdc_id}",
        {"api_key": settings.usda_api_key},
    )


def search_food(client: httpx.Client, query: str) -> dict | None:
    if not settings.usda_api_key:
        raise USDAClientError(
            "Missing USDA_API_KEY. Sign up free at https://fdc.nal.usda.gov/api-key-signup.html"
        )

    data = _get_json(
        client,
        f"{USDA_BASE}/foods/search",
        {
            "api_key": settings.usda_api_key,
            "query": query,
            "pageSize": 1,
        },
    )

    foods = data.get("foods") or []
    if not foods:
        return None

    food = foods[0]
    nutrients = food.get("foodNutrients") or []

    if not nutrients and food.get("fdcId"):
        try:
            detail = fetch_food_detail(client, int(food["fdcId"]))
            food["foodNutrients"] = detail.get("foodNutrients") or []
            food["description"] = detail.get("description") or food.get("description")
        except USDAClientError:
            # Keep search result even if detail endpoint fails
            pass

    return food
