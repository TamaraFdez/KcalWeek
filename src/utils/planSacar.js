import { cantidadDe } from "./cantidades";
import { comidasDelDia, DIAS } from "./semana";

const INGREDIENTE = "carne picada";
export const DIA_DOBLE = "Viernes";
const TIPO_DOBLE = "cena";
const ENVASE_GRAMOS = 250;
const ENVASE_UNIDADES = 1;

const redondear = (numero) => Math.round(numero * 100) / 100;

export function envaseDe({ envase, porUnidad }) {
  return envase ?? (porUnidad ? ENVASE_UNIDADES : ENVASE_GRAMOS);
}

const nombre = ({ name }) => name.trim().toLowerCase();

export function esDoble(alimento) {
  return alimento.diaDoble ?? nombre(alimento).startsWith(INGREDIENTE);
}

export function cantidadDoblable(semana, id) {
  return (semana[DIA_DOBLE]?.[TIPO_DOBLE] ?? [])
    .filter((item) => item.id === id)
    .reduce((total, item) => total + cantidadDe(item), 0);
}

export function usoConDoble(uso, extra) {
  return { ...uso, [DIA_DOBLE]: redondear(uso[DIA_DOBLE] + extra) };
}

export function ingredientePorDefecto(alimentos) {
  const alimento =
    alimentos.find((otro) => nombre(otro) === INGREDIENTE) ??
    alimentos.find((otro) => nombre(otro).startsWith(INGREDIENTE));
  return alimento ? [alimento.id] : [];
}

export function usoPorDia(semana, id) {
  return Object.fromEntries(
    DIAS.map((dia) => {
      const cantidades = comidasDelDia(semana, dia)
        .filter((item) => item.id === id)
        .map(cantidadDe);
      return [dia, redondear(cantidades.reduce((total, cantidad) => total + cantidad, 0))];
    })
  );
}

export default function planSacar(uso, envase) {
  if (!(envase > 0)) return [];
  let sobra = 0;

  return DIAS.filter((dia) => uso[dia] > 0).map((dia) => {
    const necesita = uso[dia];
    const falta = redondear(Math.max(0, necesita - sobra));
    const envases = Math.ceil(redondear(falta / envase));
    const saca = redondear(envases * envase);
    sobra = redondear(sobra + saca - necesita);
    return { dia, necesita, envases, saca, sobra };
  });
}
