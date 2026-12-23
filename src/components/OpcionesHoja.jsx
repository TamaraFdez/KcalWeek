import { Check } from "lucide-react";
import { DIAS } from "../utils/semana";

function Grupo({ titulo, opciones, elegida, onAlternar }) {
  return (
    <fieldset className="grupo-etiquetas">
      <legend>{titulo}</legend>
      <div className="etiquetas">
        {opciones.map(({ id, nombre }) => (
          <button key={id} aria-pressed={elegida(id)} onClick={() => onAlternar(id)}>
            {elegida(id) && <Check size={14} />}
            {nombre}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function OpcionesHoja({ tipos, alimentos, opciones, onAlternar }) {
  return (
    <section className="panel opciones-hoja no-imprimir" aria-label="Qué sale en el documento">
      <div>
        <h2>Qué sale en el documento</h2>
        <small>Pulsa para quitar o poner. Solo cambia el documento, no tu semana.</small>
      </div>
      <Grupo
        titulo="Comidas"
        opciones={tipos}
        elegida={(id) => opciones.columnas.includes(id)}
        onAlternar={(id) => onAlternar("columnas", id)}
      />
      <Grupo
        titulo="Días"
        opciones={DIAS.map((dia) => ({ id: dia, nombre: dia }))}
        elegida={(id) => opciones.dias.includes(id)}
        onAlternar={(id) => onAlternar("dias", id)}
      />
      {alimentos.length > 0 && (
        <Grupo
          titulo="Alimentos"
          opciones={alimentos.map(({ id, name }) => ({ id, nombre: name }))}
          elegida={(id) => !opciones.ocultos.includes(id)}
          onAlternar={(id) => onAlternar("ocultos", id)}
        />
      )}
    </section>
  );
}
