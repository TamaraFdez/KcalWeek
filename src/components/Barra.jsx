export default function Barra({ nombre, porcentaje, avisarSiSePasa }) {
  const ancho = Math.min(porcentaje, 100);

  return (
    <div
      className="progreso-barra"
      role="progressbar"
      aria-label={nombre}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={ancho}
    >
      <div
        className={avisarSiSePasa && porcentaje > 100 ? "progreso-relleno pasado" : "progreso-relleno"}
        style={{ width: `${ancho}%` }}
      />
    </div>
  );
}
