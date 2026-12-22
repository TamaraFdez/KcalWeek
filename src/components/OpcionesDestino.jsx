import { useComidas } from "../context/useComidas";
import { DIAS } from "../utils/semana";

export default function OpcionesDestino({ dia, tipo, marcarVacios = false }) {
  const { weekMeals, tiposDelDia, nombreTipo } = useComidas();

  function texto(otroDia, otroTipo) {
    const vacio = marcarVacios && !weekMeals[otroDia]?.[otroTipo]?.length;
    return `${otroDia}: ${nombreTipo(otroTipo)}${vacio ? " (vacío)" : ""}`;
  }

  return DIAS.map((otroDia) => (
    <optgroup key={otroDia} label={otroDia}>
      {tiposDelDia(otroDia)
        .filter((otroTipo) => otroDia !== dia || otroTipo !== tipo)
        .map((otroTipo) => (
          <option key={otroTipo} value={`${otroDia}|${otroTipo}`}>
            {texto(otroDia, otroTipo)}
          </option>
        ))}
    </optgroup>
  ));
}
