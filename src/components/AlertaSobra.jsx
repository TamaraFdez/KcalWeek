import { TriangleAlert } from "lucide-react";
import { textoCantidad } from "../utils/cantidades";

export default function AlertaSobra({ alimento: { name, porUnidad }, plan }) {
  const sobra = plan.at(-1)?.sobra ?? 0;
  if (sobra === 0) return null;

  return (
    <div className="alerta no-imprimir" role="status">
      <TriangleAlert size={24} />
      <p>
        {name}: al final de la semana sobran <strong>{textoCantidad(sobra, porUnidad)}</strong>
      </p>
      <a href="#">Ajustar la semana</a>
    </div>
  );
}
