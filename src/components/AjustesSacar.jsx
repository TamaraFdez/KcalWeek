import { ChevronDown, X } from "lucide-react";
import { useComidas } from "../context/useComidas";
import { ordenarPorNombre } from "../utils/etiquetas";
import { envaseDe } from "../utils/planSacar";

export default function AjustesSacar({ elegidos, onCambiar }) {
  const { foodItems, marcarAlimento } = useComidas();
  const ids = elegidos.map(({ id }) => id);
  const libres = ordenarPorNombre(foodItems).filter(({ id }) => !ids.includes(id));

  function cambiarEnvase(id, { value, validity }) {
    if (!validity.badInput) marcarAlimento(id, { envase: Math.max(0, Number(value) || 0) });
  }

  return (
    <details className="ajustes-sacar">
      <summary>
        Ajustes <ChevronDown size={16} />
      </summary>
      <div className="ajustes-contenido">
        {elegidos.map((alimento) => (
          <div className="fila" key={alimento.id}>
            <label>
              Envase de {alimento.name} ({alimento.porUnidad ? "unidades" : "g"})
              <input
                type="number"
                min="0"
                step="any"
                value={envaseDe(alimento) || ""}
                onChange={(e) => cambiarEnvase(alimento.id, e.target)}
                onBlur={() => alimento.envase === 0 && marcarAlimento(alimento.id, { envase: undefined })}
              />
            </label>
            <button
              className="boton-icono peligro"
              aria-label={`Quitar ${alimento.name} del documento`}
              onClick={() => onCambiar(ids.filter((id) => id !== alimento.id))}
            >
              <X size={18} />
            </button>
          </div>
        ))}

        <label>
          Añadir otro ingrediente
          <select value="" onChange={(e) => onCambiar([...ids, e.target.value])}>
            <option value="" disabled>Elige un ingrediente...</option>
            {libres.map(({ id, name }) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>
        </label>
      </div>
    </details>
  );
}
