import Foundation

/// Matches FastAPI `NutritionTotals` in backend/models/nutrition.py
struct NutritionTotals: Codable {
    let calories: Double
    let proteinG: Double
    let carbsG: Double
    let fatG: Double

    enum CodingKeys: String, CodingKey {
        case calories
        case proteinG = "protein_g"
        case carbsG = "carbs_g"
        case fatG = "fat_g"
    }
}

struct IngredientNutrition: Codable, Identifiable {
    var id: String { name }
    let name: String
    let fdcId: Int?
    let description: String?
    let per100g: NutritionTotals
    let note: String?

    enum CodingKeys: String, CodingKey {
        case name
        case fdcId = "fdc_id"
        case description
        case per100g = "per_100g"
        case note
    }
}

struct NutritionAnalysisResponse: Codable {
    let ingredients: [IngredientNutrition]
    let totals: NutritionTotals
    let assumptions: [String]
    let source: String
}

struct NutritionAnalyzeRequest: Encodable {
    let ingredients: String
}
