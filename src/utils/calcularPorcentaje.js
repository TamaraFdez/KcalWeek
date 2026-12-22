export default function calcularPorcentaje(valor, objetivo) {
  return objetivo > 0 ? Math.round((valor / objetivo) * 100) : 0;
}
