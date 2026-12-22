export const MODOS = {
  Definicion: { titulo: "Déficit", factor: 0.8, proteinas: [1.6, 2.6], carbohidratos: [2, 4] },
  Mantenimiento: { titulo: "Mantenimiento", factor: 1, proteinas: [0.8, 2], carbohidratos: [5, 7] },
  Volumen: { titulo: "Superávit", factor: 1.15, proteinas: [1.6, 2.2], carbohidratos: [4, 7] },
};

export default function calcularObjetivos(usuario) {
  const peso = Number(usuario.peso) || 0;
  const altura = Number(usuario.altura) || 0;
  const edad = Number(usuario.edad) || 0;
  const modo = MODOS[usuario.modo] ?? MODOS.Definicion;

  const base = 10 * peso + 6.25 * altura - 5 * edad;
  const metabolismo = usuario.sexo === "hombre" ? base + 5 : base - 161;
  const gastoDiario = Math.round(metabolismo * Number(usuario.actividad));
  const porPeso = (gramos) => Math.round(peso * gramos);

  return {
    titulo: modo.titulo,
    kcal: Math.max(0, Math.round(gastoDiario * modo.factor)),
    proteinas: Number(usuario.proteinas) || 0,
    carbohidratos: Number(usuario.carbohidratos) || 0,
    proteinasRecomendadas: modo.proteinas.map(porPeso),
    carbohidratosRecomendados: modo.carbohidratos.map(porPeso),
  };
}
