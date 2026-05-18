from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import exercise, goals, nutrition
from utils.config import settings

app = FastAPI(
    title="Health AI API",
    description="Modular FastAPI backend for nutrition, exercise, goals, and more.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(nutrition.router)
app.include_router(exercise.router)
app.include_router(goals.router)


@app.get("/health")
async def health() -> dict[str, object]:
    """Use this to confirm the latest backend is running (not an old stale process)."""
    return {
        "status": "ok",
        "version": "0.2.0",
        "features": ["nutrition", "exercise", "goals"],
    }
