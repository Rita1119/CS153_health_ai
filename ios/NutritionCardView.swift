import SwiftUI

/// Reusable ink-style macro card for the dashboard.
struct NutritionCardView: View {
    let title: String
    let value: String
    let unit: String

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(title.uppercased())
                .font(.caption)
                .tracking(2)
                .foregroundStyle(.secondary)

            HStack(alignment: .firstTextBaseline, spacing: 4) {
                Text(value)
                    .font(.title2)
                    .fontWeight(.light)
                Text(unit)
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(16)
        .background(Color(white: 0.98))
        .overlay(
            RoundedRectangle(cornerRadius: 4)
                .stroke(Color.black.opacity(0.12), lineWidth: 1)
        )
    }
}

struct NutritionDashboardView: View {
    let totals: NutritionTotals

    var body: some View {
        LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 12) {
            NutritionCardView(title: "Calories", value: formatted(totals.calories), unit: "kcal")
            NutritionCardView(title: "Protein", value: formatted(totals.proteinG), unit: "g")
            NutritionCardView(title: "Carbs", value: formatted(totals.carbsG), unit: "g")
            NutritionCardView(title: "Fat", value: formatted(totals.fatG), unit: "g")
        }
    }

    private func formatted(_ n: Double) -> String {
        String(format: "%.0f", n)
    }
}
