import { useState } from "react";
import { Plus } from "lucide-react";
import { useComidas } from "../context/useComidas";
import validarComida from "../utils/validarComida";
import BuscadorAlimentos from "./BuscadorAlimentos";
import CamposComida from "./CamposComida";

const COMIDA_VACIA = {
  name: "",
  kcal: 0,
  protein: 0,
  carbs: 0,
  nota: "",
  porUnidad: false,
  etiquetas: [],
  etiquetaNueva: "",
};

export default function AddFoodForm() {
  const { agregarComida } = useComidas();
  const [nuevaComida, setNuevaComida] = useState(COMIDA_VACIA);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  function cambiar(e) {
    const { name, value } = e.target;
    setNuevaComida((prev) => ({ ...prev, [name]: value }));
    setAviso("");
  }

  function elegirAlimento({ name, kcal, protein, carbs, nota }) {
    setNuevaComida((prev) => ({ ...prev, name, kcal, protein, carbs, nota, porUnidad: false }));
    setError("");
    setAviso(`${name} está listo. Ponle etiquetas si quieres y pulsa Añadir.`);
  }

  function guardar(e) {
    e.preventDefault();
    const fallo = validarComida(nuevaComida);
    setError(fallo);
    if (fallo) return;

    agregarComida(nuevaComida);
    setAviso(`${nuevaComida.name.trim()} ya está en tu lista.`);
    setNuevaComida(COMIDA_VACIA);
  }

  return (
    <div className="panel">
      <h2>Añadir una comida</h2>
      <BuscadorAlimentos onElegir={elegirAlimento} />

      <form className="panel-separado" onSubmit={guardar} noValidate>
        <CamposComida comida={nuevaComida} onCambiar={cambiar} />

        {error && <p className="mensaje-error" role="alert">{error}</p>}
        {aviso && <p className="mensaje-ok" role="status">{aviso}</p>}

        <button className="boton-principal">
          <Plus size={16} /> Añadir
        </button>
      </form>
    </div>
  );
}
