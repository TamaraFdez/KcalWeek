import calcularPorcentaje from "../utils/calcularPorcentaje";
import Barra from "./Barra";

export default function BarraProgreso({ nombre, valor, objetivo, unidad, avisarSiSePasa, children }) {
  const total = Math.round(valor).toLocaleString("es-ES");
  const porcentaje = calcularPorcentaje(valor, objetivo);

  return (
    <div className="progreso">
      <div className="progreso-titulo">
        <span>{nombre}</span>
        <span>{porcentaje}%</span>
      </div>

      <Barra nombre={nombre} porcentaje={porcentaje} avisarSiSePasa={avisarSiSePasa} />

      <p className="progreso-numeros">
        {total}
        {unidad} de {objetivo.toLocaleString("es-ES")}
        {unidad} esta semana
      </p>
      <p className="progreso-detalle">{children}</p>
    </div>
  );
}
