import { factorDe } from "./cantidades";

export default function calcularMacrosPorGramos(item) {
  const factor = factorDe(item);
  return {
    kcal: item.kcal * factor,
    protein: item.protein * factor,
    carbs: item.carbs * factor,
  };
}
