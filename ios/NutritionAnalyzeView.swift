import SwiftUI

/// Example screen: call FastAPI after user generates / enters ingredients.
struct NutritionAnalyzeView: View {
    @State private var ingredients = "chicken, rice, spinach"
    @State private var result: NutritionAnalysisResponse?
    @State private var errorMessage: String?
    @State private var isLoading = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                Text("Nutrition")
                    .font(.largeTitle)
                    .fontWeight(.light)

                TextField("Ingredients (comma separated)", text: $ingredients, axis: .vertical)
                    .lineLimit(3...6)
                    .padding(12)
                    .background(Color(white: 0.98))
                    .overlay(RoundedRectangle(cornerRadius: 4).stroke(Color.black.opacity(0.12)))

                Button(action: { Task { await analyze() } }) {
                    Text(isLoading ? "Calculating…" : "Calculate nutrition")
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 14)
                }
                .buttonStyle(.borderedProminent)
                .tint(.black)
                .disabled(isLoading)

                if let errorMessage {
                    Text(errorMessage)
                        .font(.footnote)
                        .foregroundStyle(.red)
                }

                if let result {
                    NutritionDashboardView(totals: result.totals)

                    Text("Assumptions")
                        .font(.caption)
                        .tracking(2)
                        .foregroundStyle(.secondary)
                    ForEach(result.assumptions, id: \.self) { line in
                        Text("· \(line)").font(.footnote)
                    }
                }
            }
            .padding(24)
        }
        .background(Color(red: 0.97, green: 0.96, blue: 0.94))
    }

    private func analyze() async {
        isLoading = true
        errorMessage = nil
        result = nil
        defer { isLoading = false }

        do {
            result = try await NutritionAPI.analyze(ingredients: ingredients)
        } catch {
            errorMessage = error.localizedDescription
        }
    }
}

#Preview {
    NutritionAnalyzeView()
}
