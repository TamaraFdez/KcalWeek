import { MODOS } from "./calcularObjetivos";

const ERROR_COPIA = "Este archivo no es una copia de KcalWeek o está dañado.";

const esObjeto = (valor) =>
  typeof valor === "object" && valor !== null && !Array.isArray(valor);

const sonEtiquetas = (etiquetas) =>
  etiquetas === undefined ||
  (Array.isArray(etiquetas) && etiquetas.every((etiqueta) => typeof etiqueta === "string"));

const esOpcional = (valor, tipo) => valor === undefined || typeof valor === tipo;

const esComida = (comida) =>
  esObjeto(comida) &&
  typeof comida.id === "string" &&
  typeof comida.name === "string" &&
  sonEtiquetas(comida.etiquetas) &&
  esOpcional(comida.porUnidad, "boolean") &&
  esOpcional(comida.envase, "number") &&
  esOpcional(comida.diaDoble, "boolean") &&
  esOpcional(comida.unidades, "number") &&
  [comida.kcal, comida.protein, comida.carbs].every(Number.isFinite);

const esComidaDelDia = (comida) =>
  esComida(comida) && typeof comida.uid === "string" && Number.isFinite(comida.grams);

const esSemana = (semana) =>
  esObjeto(semana) &&
  Object.values(semana).every(
    (dia) =>
      esObjeto(dia) &&
      Object.values(dia).every(
        (comidas) => Array.isArray(comidas) && comidas.every(esComidaDelDia)
      )
  );

const sonMomentos = (momentos) =>
  momentos === undefined || (esObjeto(momentos) && Object.values(momentos).every(Array.isArray));

const sonTiposComida = (tipos) =>
  tipos === undefined ||
  (Array.isArray(tipos) &&
    tipos.every(
      (tipo) =>
        esObjeto(tipo) && typeof tipo.id === "string" && typeof tipo.nombre === "string"
    ));

const esSemanaGuardada = (guardada) =>
  esObjeto(guardada) &&
  typeof guardada.id === "string" &&
  typeof guardada.nombre === "string" &&
  guardada.modo in MODOS &&
  sonMomentos(guardada.momentos) &&
  sonTiposComida(guardada.tiposComida) &&
  esSemana(guardada.semana);

export function crearCopia(datos) {
  return JSON.stringify({ app: "KcalWeek", version: 1, ...datos }, null, 2);
}

export function leerCopia(texto) {
  let copia;
  try {
    copia = JSON.parse(texto);
  } catch (error) {
    throw new Error(ERROR_COPIA, { cause: error });
  }

  const valida =
    esObjeto(copia) &&
    copia.app === "KcalWeek" &&
    esObjeto(copia.usuario) &&
    Array.isArray(copia.foodItems) &&
    copia.foodItems.every(esComida) &&
    esSemana(copia.weekMeals) &&
    sonMomentos(copia.momentos) &&
    sonTiposComida(copia.tiposComida) &&
    Array.isArray(copia.semanasGuardadas) &&
    copia.semanasGuardadas.every(esSemanaGuardada);

  if (!valida) throw new Error(ERROR_COPIA);
  return copia;
}
