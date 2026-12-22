import { useState } from "react";
import { useComidas } from "../context/useComidas";
import SelectorEtiquetas from "./SelectorEtiquetas";

export default function EtiquetarAlimento({ alimento, onTerminar }) {
  const { editarComida } = useComidas();
  const [datos, setDatos] = useState({ etiquetas: alimento.etiquetas ?? [], etiquetaNueva: "" });

  function cambiar({ target: { name, value } }) {
    setDatos((prev) => ({ ...prev, [name]: value }));
  }

  function guardar() {
    editarComida({ ...alimento, ...datos });
    onTerminar();
  }

  return (
    <>
      <strong>{alimento.name}</strong>
      <SelectorEtiquetas comida={datos} onCambiar={cambiar} />
      <div className="fila">
        <button className="boton-principal" onClick={guardar}>Guardar</button>
        <button onClick={onTerminar}>Cancelar</button>
      </div>
    </>
  );
}
