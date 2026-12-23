import { Check } from "lucide-react";
import { textoCantidad } from "../utils/cantidades";
import { DIA_DOBLE } from "../utils/planSacar";

export default function IngredienteSacar({
  alimento: { name, porUnidad },
  envase,
  doble,
  sePuedeDoblar,
  plan,
  onDoblar,
}) {
  const total = plan.reduce((suma, { envases }) => suma + envases, 0);
  const sobra = plan.at(-1)?.sobra ?? 0;
  const texto = (cantidad) => textoCantidad(cantidad, porUnidad);

  return (
    <section className="ingrediente-sacar" aria-label={name}>
      <div>
        <h2>{name}</h2>
        <small>Envases de {texto(envase)}</small>
      </div>

      {plan.length === 0 ? (
        <p>No lo usas ningún día de esta semana.</p>
      ) : (
        <>
          <ul className="uso-dias" aria-label="Lo que usas y sacas cada día">
            {plan.map(({ dia, necesita, envases }) => (
              <li key={dia} className={envases > 0 ? "saca" : undefined}>
                <strong>{dia}</strong>{" "}
                {dia === DIA_DOBLE && sePuedeDoblar && (
                  <button
                    className="boton-doble"
                    aria-pressed={doble}
                    aria-label={`Doble de ${name} en la cena del ${dia.toLowerCase()}`}
                    title={doble ? "Quitar el doble de la cena" : "Sacar el doble para la cena. No cambia las kcal"}
                    onClick={onDoblar}
                  >
                    x2
                  </button>
                )}
                <span>usas {texto(necesita)}</span>{" "}
                <span className="cuantos">{envases > 0 ? `Saca ${envases}` : "Ya hay"}</span>
              </li>
            ))}
          </ul>
          <p className="total-envases">
            <strong>{total}</strong> {total === 1 ? "envase" : "envases"} en toda la semana
          </p>
          {sobra === 0 && (
            <p className="mensaje-ok justo">
              <Check size={16} /> No sobra nada
            </p>
          )}
        </>
      )}
    </section>
  );
}
