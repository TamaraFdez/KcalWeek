import SelectorEtiquetas from "./SelectorEtiquetas";

export default function CamposComida({ comida, onCambiar }) {
  return (
    <>
      <label>
        Nombre
        <input type="text" name="name" value={comida.name} onChange={onCambiar} />
      </label>
      <fieldset className="modos dos" aria-label="Cómo se mide">
        {[[false, "Por 100 g"], [true, "Por unidad"]].map(([porUnidad, texto]) => (
          <label key={texto}>
            <input
              type="radio"
              name="porUnidad"
              checked={Boolean(comida.porUnidad) === porUnidad}
              onChange={() => onCambiar({ target: { name: "porUnidad", value: porUnidad } })}
            />
            {texto}
          </label>
        ))}
      </fieldset>
      <small>
        {comida.porUnidad
          ? "Pon el total de 1 entera, por ejemplo una hamburguesa con todo. En la semana eliges cuántas, sin gramos."
          : "Valores por cada 100 g:"}
      </small>
      <div className="campos">
        <label>
          Kcal
          <input type="number" min="0" step="any" name="kcal" value={comida.kcal} onChange={onCambiar} />
        </label>
        <label>
          Proteínas (g)
          <input type="number" min="0" step="any" name="protein" value={comida.protein} onChange={onCambiar} />
        </label>
        <label>
          Hidratos (g)
          <input type="number" min="0" step="any" name="carbs" value={comida.carbs} onChange={onCambiar} />
        </label>
      </div>
      <SelectorEtiquetas comida={comida} onCambiar={onCambiar} />
      <label>
        Nota (opcional)
        <input type="text" name="nota" value={comida.nota} onChange={onCambiar} />
      </label>
    </>
  );
}
