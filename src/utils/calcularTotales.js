import calcularMacrosPorGramos from "./calcularMacrosPorGramos";

export default function calcularTotales(comidas) {
  return comidas.map(calcularMacrosPorGramos).reduce(
    (total, { kcal, protein, carbs }) => ({
      kcal: total.kcal + kcal,
      protein: total.protein + protein,
      carbs: total.carbs + carbs,
    }),
    { kcal: 0, protein: 0, carbs: 0 }
  );
}
