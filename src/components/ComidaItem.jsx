import { useState } from "react";
import { X } from "lucide-react";
import { useComidas } from "../context/useComidas";
import arrastrar from "../utils/arrastrar";
import { cantidadDe } from "../utils/cantidades";
import calcularMacrosPorGramos from "../utils/calcularMacrosPorGramos";
import OpcionesDestino from "./OpcionesDestino";

export default function ComidaItem({ item, dia, tipo }) {
  const { cambiarCantidad, quitarDelDia, moverComida } = useComidas();
  const [encima, setEncima] = useState(false);
  const [mostrarNota, setMostrarNota] = useState(false);
  const cantidad = cantidadDe(item);
  const macros = calcularMacrosPorGramos(item);

  function cambiar({ target }) {
    if (!target.validity.badInput) cambiarCantidad(dia, tipo, item.uid, target.value);
  }

  function mover(e) {
    const [diaDestino, tipoDestino] = e.target.value.split("|");
    moverComida({ uid: item.uid, fromDia: dia, fromTipo: tipo }, diaDestino, tipoDestino);
  }

  function empezarArrastre(e) {
    arrastrar(e, item.name, (otroDia, otroTipo) => {
      if (otroDia === dia && otroTipo === tipo) return;
      moverComida({ uid: item.uid, fromDia: dia, fromTipo: tipo }, otroDia, otroTipo);
    });
  }

  return (
    <div
      className="meal-item"
      onPointerDown={empezarArrastre}
      onMouseEnter={() => setEncima(true)}
      onMouseLeave={() => setEncima(false)}
      onClick={() => setMostrarNota((prev) => !prev)}
    >
      <strong>{item.name}</strong>
      <button
        className="boton-icono peligro"
        aria-label={`Quitar ${item.name}`}
        onClick={() => quitarDelDia(dia, tipo, item.uid)}
      >
        <X size={18} />
      </button>

      <p>
        {Math.round(macros.kcal)} kcal, {Math.round(macros.protein)} g proteínas,{" "}
        {Math.round(macros.carbs)} g hidratos
      </p>
      {(encima || mostrarNota) && item.nota && <p>Nota: {item.nota}</p>}

      <label className="gramos" onClick={(e) => e.stopPropagation()}>
        <input
          type="number"
          min="0"
          step={item.porUnidad ? "any" : "1"}
          aria-label={`${item.porUnidad ? "Unidades" : "Gramos"} de ${item.name}`}
          value={cantidad}
          onChange={cambiar}
        />
        {item.porUnidad ? (cantidad === 1 ? "unidad" : "unidades") : "g"}
      </label>

      <select
        className="selector-accion"
        aria-label={`Mover ${item.name} a otro sitio`}
        value=""
        onClick={(e) => e.stopPropagation()}
        onChange={mover}
      >
        <option value="" disabled>Mover a...</option>
        <OpcionesDestino dia={dia} tipo={tipo} />
      </select>
    </div>
  );
}
