import { textoCantidad } from "../utils/cantidades";

export default function IngredienteSacar({ alimento: { name, porUnidad }, envase, plan }) {
  const total = plan.reduce((suma, { envases }) => suma + envases, 0);
  const sobra = plan.at(-1)?.sobra ?? 0;
  const texto = (cantidad) => textoCantidad(cantidad, porUnidad);

  return (
    <section className="ingrediente-sacar" aria-label={name}>
      <h2>{name}</h2>
      <p>Envases de {texto(envase)}</p>

      {plan.length === 0 ? (
        <p>No lo usas ningún día de esta semana.</p>
      ) : (
        <>
          <ul className="uso-dias" aria-label="Lo que usas cada día">
            {plan.map(({ dia, necesita }) => (
              <li key={dia}>
                <span>{dia}</span> <strong>{texto(necesita)}</strong>
              </li>
            ))}
          </ul>
          <p>
            {total} {total === 1 ? "envase" : "envases"} en toda la semana.
            {sobra === 0 && " No sobra nada."}
          </p>
        </>
      )}
    </section>
  );
}
