import { DIAS } from "../utils/semana";
import { useLocalStorage } from "./useLocalStorage";

const INICIALES = { columnas: ["comida", "cena"], dias: DIAS, ocultos: [] };

function adaptar(guardadas) {
  const lista = (nombre) =>
    Array.isArray(guardadas?.[nombre]) ? guardadas[nombre] : INICIALES[nombre];
  return { columnas: lista("columnas"), dias: lista("dias"), ocultos: lista("ocultos") };
}

export function useOpcionesHoja() {
  const [opciones, setOpciones] = useLocalStorage("opcionesHoja", INICIALES, adaptar);

  function alternar(nombre, valor) {
    setOpciones((prev) => ({
      ...prev,
      [nombre]: prev[nombre].includes(valor)
        ? prev[nombre].filter((otro) => otro !== valor)
        : [...prev[nombre], valor],
    }));
  }

  return { opciones, alternar };
}
