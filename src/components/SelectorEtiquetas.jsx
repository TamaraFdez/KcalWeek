import { Plus } from "lucide-react";
import { useComidas } from "../context/useComidas";
import { etiquetasEnUso, sumarEtiqueta } from "../utils/etiquetas";

export default function SelectorEtiquetas({ comida, onCambiar }) {
  const { foodItems } = useComidas();
  const { etiquetas, etiquetaNueva } = comida;
  const conocidas = [...new Set([...etiquetasEnUso(foodItems), ...etiquetas])];

  const cambiar = (name, value) => onCambiar({ target: { name, value } });

  function alternar(etiqueta) {
    const quitar = etiquetas.includes(etiqueta);
    cambiar(
      "etiquetas",
      quitar ? etiquetas.filter((otra) => otra !== etiqueta) : [...etiquetas, etiqueta]
    );
  }

  function crear() {
    cambiar("etiquetas", sumarEtiqueta(etiquetas, etiquetaNueva, conocidas));
    cambiar("etiquetaNueva", "");
  }

  function crearConEnter(e) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    crear();
  }

  return (
    <fieldset className="grupo-etiquetas">
      <legend>Etiquetas (opcional)</legend>
      {conocidas.length > 0 && (
        <div className="etiquetas">
          {conocidas.map((etiqueta) => (
            <button
              type="button"
              key={etiqueta}
              aria-pressed={etiquetas.includes(etiqueta)}
              onClick={() => alternar(etiqueta)}
            >
              {etiqueta}
            </button>
          ))}
        </div>
      )}
      <div className="fila">
        <input
          type="text"
          name="etiquetaNueva"
          maxLength={20}
          value={etiquetaNueva}
          onChange={onCambiar}
          onKeyDown={crearConEnter}
          placeholder="Escribe una etiqueta..."
          aria-label="Etiqueta nueva"
        />
        <button type="button" aria-label="Crear etiqueta" disabled={!etiquetaNueva.trim()} onClick={crear}>
          <Plus size={16} />
        </button>
      </div>
    </fieldset>
  );
}
