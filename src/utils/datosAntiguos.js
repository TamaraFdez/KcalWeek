import { MODOS } from "./calcularObjetivos";
import { comidasDeLaSemana, DIAS } from "./semana";

const CLAVES = ["usuario", "foodItems", "weekMeals"];
const DIAS_SIN_TILDE = { Miercoles: "Miércoles", Sabado: "Sábado" };

export const USUARIO_INICIAL = {
  peso: "74",
  altura: "168",
  edad: "32",
  sexo: "hombre",
  actividad: "1.55",
  proteinas: "200",
  carbohidratos: "300",
  modo: "Definicion",
};

const esObjeto = (valor) =>
  typeof valor === "object" && valor !== null && !Array.isArray(valor);

export function guardarRespaldo() {
  const esVersionAntigua =
    CLAVES.some((clave) => localStorage.getItem(clave)) &&
    !localStorage.getItem("momentos") &&
    !localStorage.getItem("respaldo");
  if (!esVersionAntigua) return;

  const datos = Object.fromEntries(CLAVES.map((clave) => [clave, localStorage.getItem(clave)]));
  localStorage.setItem("respaldo", JSON.stringify({ fecha: new Date().toISOString(), ...datos }));
}

export function adaptarUsuario(guardado) {
  if (!esObjeto(guardado)) return USUARIO_INICIAL;
  const usuario = { ...USUARIO_INICIAL, ...guardado };
  return usuario.modo in MODOS ? usuario : { ...usuario, modo: USUARIO_INICIAL.modo };
}

function adaptarComida(comida) {
  return {
    ...comida,
    id: String(comida.id || "sin-nombre"),
    name: String(comida.name || "Sin nombre"),
    kcal: Number(comida.kcal) || 0,
    protein: Number(comida.protein) || 0,
    carbs: Number(comida.carbs) || 0,
    nota: comida.nota ?? "",
  };
}

export function adaptarLista(guardadas) {
  if (!Array.isArray(guardadas)) return [];
  const usados = new Set();

  return guardadas.filter(esObjeto).map((guardada) => {
    const comida = adaptarComida(guardada);
    let id = comida.id;
    for (let i = 2; usados.has(id); i++) id = `${comida.id}-${i}`;
    usados.add(id);
    return { ...comida, id };
  });
}

function adaptarBloque(comidas) {
  if (!Array.isArray(comidas)) return [];

  return comidas.filter(esObjeto).map((guardada) => {
    const comida = adaptarComida(guardada);
    return {
      ...comida,
      uid: String(guardada.uid || `${comida.id}-${Math.random()}`),
      grams: Number(guardada.grams) || 0,
    };
  });
}

function adaptarDia(dia) {
  if (Array.isArray(dia)) return { comida: adaptarBloque(dia) };
  if (!esObjeto(dia)) return {};
  return Object.fromEntries(
    Object.entries(dia).map(([tipo, comidas]) => [tipo, adaptarBloque(comidas)])
  );
}

export function adaptarSemana(guardada) {
  if (!esObjeto(guardada)) return {};

  const semana = {};
  for (const dia of DIAS) {
    if (esObjeto(guardada[dia])) semana[dia] = adaptarDia(guardada[dia]);
  }
  if (comidasDeLaSemana(semana).length > 0) return semana;

  for (const [nombre, contenido] of Object.entries(guardada)) {
    const dia = DIAS_SIN_TILDE[nombre] ?? nombre;
    if (DIAS.includes(dia)) semana[dia] = adaptarDia(contenido);
  }
  return semana;
}
