export default function FiltroEtiquetas({ opciones, elegida, onElegir }) {
  if (opciones.length === 0) return null;

  return (
    <div className="etiquetas" role="group" aria-label="Filtrar por etiqueta">
      {opciones.map((etiqueta) => (
        <button
          type="button"
          key={etiqueta}
          aria-pressed={etiqueta === elegida}
          onClick={() => onElegir(etiqueta === elegida ? "" : etiqueta)}
        >
          {etiqueta}
        </button>
      ))}
    </div>
  );
}
