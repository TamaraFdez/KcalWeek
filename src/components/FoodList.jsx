import { useState } from "react";
import { Pencil, Star, Tag, Trash2 } from "lucide-react";
import { useComidas } from "../context/useComidas";
import { textoValores } from "../utils/cantidades";
import { favoritosPrimero, ordenarPorNombre, SIN_ETIQUETA } from "../utils/etiquetas";
import { useFiltroComidas } from "../hooks/useFiltroComidas";
import validarComida from "../utils/validarComida";
import CamposComida from "./CamposComida";
import EtiquetarAlimento from "./EtiquetarAlimento";
import FiltroEtiquetas from "./FiltroEtiquetas";

export default function FoodList() {
  const { foodItems, borrarComida, borrarEtiqueta, editarComida, marcarAlimento } = useComidas();
  const [editId, setEditId] = useState(null);
  const [etiquetandoId, setEtiquetandoId] = useState(null);
  const [editData, setEditData] = useState(null);
  const { texto, setTexto, etiqueta, setEtiqueta, opciones, filtradas } =
    useFiltroComidas(foodItems);
  const [error, setError] = useState("");

  const visibles = favoritosPrimero(ordenarPorNombre(foodItems)).filter(
    (item) => [editId, etiquetandoId].includes(item.id) || filtradas.includes(item)
  );

  const startEditing = (item) => {
    setError("");
    setEtiquetandoId(null);
    setEditId(item.id);
    setEditData({
      name: item.name,
      kcal: item.kcal,
      protein: item.protein,
      carbs: item.carbs,
      nota: item.nota || "",
      porUnidad: Boolean(item.porUnidad),
      etiquetas: item.etiquetas ?? [],
      etiquetaNueva: "",
    });
  };

  const empezarEtiquetas = ({ id }) => {
    setEditId(null);
    setEtiquetandoId(id);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
  };

  const saveEdit = () => {
    const fallo = validarComida(editData);
    setError(fallo);
    if (fallo) return;

    editarComida({ id: editId, ...editData });
    setEditId(null);
  };

  const cancelEdit = () => {
    setEditId(null);
  };

  const confirmarBorrado = ({ id, name }) => {
    if (window.confirm(`¿Borrar ${name}? También se quitará de toda la semana.`)) borrarComida(id);
  };

  const confirmarBorradoEtiqueta = () => {
    const aviso = `¿Borrar la etiqueta "${etiqueta}"? Se quita de todos los alimentos, pero ellos no se borran.`;
    if (window.confirm(aviso)) borrarEtiqueta(etiqueta);
  };

  return (
    <div className="panel">
      <h2>Lista de alimentos</h2>
      {foodItems.length === 0 && <p>Tu lista está vacía. Añade tu primera comida desde el menú.</p>}

      {foodItems.length > 0 && (
        <input
          type="search"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar en tu lista..."
          aria-label="Buscar en tu lista"
        />
      )}
      <FiltroEtiquetas opciones={opciones} elegida={etiqueta} onElegir={setEtiqueta} />
      {etiqueta && etiqueta !== SIN_ETIQUETA && !editId && !etiquetandoId && (
        <button className="boton-peligro" onClick={confirmarBorradoEtiqueta}>
          <Trash2 size={16} /> Borrar la etiqueta "{etiqueta}"
        </button>
      )}
      {foodItems.length > 0 && filtradas.length === 0 && <p>No hay ninguno con ese filtro.</p>}

      <ul className="lista-panel">
        {visibles.map((item) =>
          etiquetandoId === item.id ? (
            <li key={item.id} className="editando">
              <EtiquetarAlimento alimento={item} onTerminar={() => setEtiquetandoId(null)} />
            </li>
          ) : editId === item.id ? (
            <li key={item.id} className="editando">
              <CamposComida comida={editData} onCambiar={handleChange} />
              {error && <p className="mensaje-error" role="alert">{error}</p>}
              <div className="fila">
                <button className="boton-principal" onClick={saveEdit}>Guardar</button>
                <button onClick={cancelEdit}>Cancelar</button>
              </div>
            </li>
          ) : (
            <li key={item.id}>
              <button
                className="boton-icono favorito"
                aria-label={`Favorito: ${item.name}`}
                aria-pressed={Boolean(item.favorito)}
                title={item.favorito ? "Quitar de favoritos" : "Poner arriba como favorito"}
                onClick={() => marcarAlimento(item.id, { favorito: !item.favorito })}
              >
                <Star size={18} />
              </button>
              <div className="lista-texto">
                <strong>{item.name}</strong>
                <small>
                  {textoValores(item)}
                </small>
                {item.nota && <small>{item.nota}</small>}
                {item.etiquetas?.length > 0 && (
                  <small className="etiquetas-comida">{item.etiquetas.join(", ")}</small>
                )}
              </div>
              <button
                className="boton-icono"
                aria-label={`Etiquetar ${item.name}`}
                title="Poner etiquetas"
                onClick={() => empezarEtiquetas(item)}
              >
                <Tag size={18} />
              </button>
              <button className="boton-icono" aria-label={`Editar ${item.name}`} onClick={() => startEditing(item)}>
                <Pencil size={18} />
              </button>
              <button
                className="boton-icono peligro"
                aria-label={`Borrar ${item.name}`}
                onClick={() => confirmarBorrado(item)}
              >
                <Trash2 size={18} />
              </button>
            </li>
          )
        )}
      </ul>
    </div>
  );
}
