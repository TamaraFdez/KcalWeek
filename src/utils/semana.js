export const DIAS = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];

export const TIPOS = ["desayuno", "almuerzo", "comida", "merienda", "cena", "batido"];

export const TIPOS_INICIALES = ["desayuno", "comida", "cena", "batido"];

export const NOMBRES_TIPO = {
  desayuno: "Desayuno",
  almuerzo: "Almuerzo",
  comida: "Comida",
  merienda: "Merienda",
  cena: "Cena",
  batido: "Batido",
};

export function comidasDelDia(semana, dia) {
  return Object.values(semana[dia] ?? {}).flat();
}

export function comidasDeLaSemana(semana) {
  return DIAS.flatMap((dia) => comidasDelDia(semana, dia));
}

export const TIPOS_DE_BASE = TIPOS_INICIALES.map((id) => ({ id, nombre: NOMBRES_TIPO[id] }));

export function crearTipo(nombre) {
  const conocido = TIPOS.find((id) => NOMBRES_TIPO[id].toLowerCase() === nombre.toLowerCase());
  return conocido
    ? { id: conocido, nombre: NOMBRES_TIPO[conocido] }
    : { id: `propio-${Date.now()}`, nombre };
}

export function ordenarTipos(tiposComida) {
  const posicion = ({ id }) => (TIPOS.includes(id) ? TIPOS.indexOf(id) : TIPOS.length);
  return [...tiposComida].sort((a, b) => posicion(a) - posicion(b));
}
