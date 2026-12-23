import { Fragment } from "react";
import { useComidas } from "../context/useComidas";
import { textoEnHoja } from "../utils/cantidades";

function diasDeSacar(plan) {
  const dias = plan
    .filter(({ envases }) => envases > 0)
    .map(({ dia, envases }) => (envases > 1 ? `${dia} x${envases}` : dia));
  return dias.join(", ") || "ningún día";
}

export default function HojaSacar({ planes, columnas, dias, ocultos }) {
  const { weekMeals } = useComidas();
  const comidasDe = (dia, tipo) =>
    (weekMeals[dia]?.[tipo] ?? []).filter(({ id }) => !ocultos.includes(id));

  return (
    <article className="hoja" aria-label="Vista previa del documento">
      {planes.length > 0 && (
        <ul className="hoja-sacar" aria-label="Días que hay que sacar">
          {planes.map(({ alimento: { id, name }, plan }) => (
            <li key={id}>
              {name}: {diasDeSacar(plan)}
            </li>
          ))}
        </ul>
      )}

      <table>
        <thead>
          <tr>
            <th>Día</th>
            {columnas.map(({ id, nombre }) => (
              <th key={id}>{nombre}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dias.map((dia) => (
            <tr key={dia}>
              <th>{dia}</th>
              {columnas.map(({ id }) => (
                <td key={id}>
                  {comidasDe(dia, id).map((item, i) => (
                    <Fragment key={item.uid}>
                      {i > 0 && " + "}
                      <span>{textoEnHoja(item)}</span>
                    </Fragment>
                  ))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
