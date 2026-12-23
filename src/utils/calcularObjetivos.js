export const GRADOS = {
  ligero: "Ligero",
  moderado: "Moderado",
  agresivo: "Agresivo",
  muyAgresivo: "Muy agresivo",
};

export const MODOS = {
  Definicion: {
    titulo: "Déficit",
    factores: { ligero: 0.9, moderado: 0.8, agresivo: 0.7, muyAgresivo: 0.6 },
    proteinas: [1.6, 2.6],
    carbohidratos: [2, 4],
  },
  Mantenimiento: { titulo: "Mantenimiento", proteinas: [0.8, 2], carbohidratos: [5, 7] },
  Volumen: {
    titulo: "Superávit",
    factores: { ligero: 1.1, moderado: 1.15, agresivo: 1.2, muyAgresivo: 1.25 },
    proteinas: [1.6, 2.2],
    carbohidratos: [4, 7],
  },
};

export function gradoElegido({ modo, grados }) {
  const grado = grados?.[modo];
  return Object.hasOwn(GRADOS, grado) ? grado : "moderado";
}

export function nombreModo(modo, grado) {
  const { titulo, factores } = MODOS[modo];
  const conGrado = factores && Object.hasOwn(GRADOS, grado);
  return conGrado ? `${titulo} ${GRADOS[grado].toLowerCase()}` : titulo;
}

export default function calcularObjetivos(usuario) {
  const peso = Number(usuario.peso) || 0;
  const altura = Number(usuario.altura) || 0;
  const edad = Number(usuario.edad) || 0;
  const modo = MODOS[usuario.modo] ?? MODOS.Definicion;

  const base = 10 * peso + 6.25 * altura - 5 * edad;
  const metabolismo = usuario.sexo === "hombre" ? base + 5 : base - 161;
  const gastoDiario = metabolismo * Number(usuario.actividad);
  const kcalCon = (factor) => Math.max(0, Math.round(gastoDiario * factor));
  const factor = modo.factores?.[gradoElegido(usuario)] ?? 1;
  const porPeso = (gramos) => Math.round(peso * gramos);

  return {
    titulo: modo.titulo,
    kcal: kcalCon(factor),
    kcalMantenimiento: kcalCon(1),
    kcalPorGrado: Object.entries(modo.factores ?? {}).map(([grado, valor]) => [grado, kcalCon(valor)]),
    proteinas: Number(usuario.proteinas) || 0,
    carbohidratos: Number(usuario.carbohidratos) || 0,
    proteinasRecomendadas: modo.proteinas.map(porPeso),
    carbohidratosRecomendados: modo.carbohidratos.map(porPeso),
  };
}
