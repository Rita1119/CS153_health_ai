import Foundation

enum NutritionAPIError: LocalizedError {
    case badURL
    case server(String)

    var errorDescription: String? {
        switch self {
        case .badURL: return "Invalid API URL."
        case .server(let message): return message
        }
    }
}

/// Calls your FastAPI backend — keep base URL in one place.
struct NutritionAPI {
    // Simulator → Mac localhost. Real device → use your Mac's LAN IP, e.g. http://192.168.1.10:8000
    static var baseURL = URL(string: "http://127.0.0.1:8000")!

    static func analyze(ingredients: String) async throws -> NutritionAnalysisResponse {
        var request = URLRequest(url: baseURL.appendingPathComponent("/nutrition/analyze"))
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try JSONEncoder().encode(NutritionAnalyzeRequest(ingredients: ingredients))

        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse else {
            throw NutritionAPIError.server("No HTTP response.")
        }

        if http.statusCode != 200 {
            struct ErrorBody: Decodable { let detail: String }
            let message = (try? JSONDecoder().decode(ErrorBody.self, from: data))?.detail
                ?? "Request failed (\(http.statusCode))"
            throw NutritionAPIError.server(message)
        }

        return try JSONDecoder().decode(NutritionAnalysisResponse.self, from: data)
    }
}
