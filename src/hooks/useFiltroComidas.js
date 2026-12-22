import { useState } from "react";
import { filtrarComidas, opcionesDeFiltro, ordenarPorNombre } from "../utils/etiquetas";

export function useFiltroComidas(comidas) {
  const [texto, setTexto] = useState("");
  const [elegida, setEtiqueta] = useState("");
  const opciones = opcionesDeFiltro(comidas);
  const etiqueta = opciones.includes(elegida) ? elegida : "";

  return {
    texto,
    setTexto,
    etiqueta,
    setEtiqueta,
    opciones,
    filtradas: filtrarComidas(ordenarPorNombre(comidas), texto, etiqueta),
  };
}
