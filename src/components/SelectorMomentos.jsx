import { useState } from "react";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { useComidas } from "../context/useComidas";

export default function SelectorMomentos({ dias, titulo, permitirBorrar = false }) {
  const { weekMeals, tipos, tiposDelDia, nombreTipo, cambiarMomento, crearMomento, borrarMomento } =
    useComidas();
  const [editando, setEditando] = useState(false);
  const [creando, setCreando] = useState(false);
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState("");

  function confirmar(tipo, accion) {
    const conComidas = dias.some((dia) => weekMeals[dia]?.[tipo]?.length > 0);
    const aviso = `Hay comidas en "${nombreTipo(tipo)}". Si lo quitas, se borran. ¿Seguir?`;
    if (!conComidas || window.confirm(aviso)) accion();
  }

  function alternar(tipo, activo) {
    if (activo) confirmar(tipo, () => cambiarMomento(dias, tipo, false));
    else cambiarMomento(dias, tipo, true);
  }

  function cerrar() {
    setCreando(false);
    setNombre("");
    setError("");
  }

  function crear(e) {
    e.preventDefault();
    const limpio = nombre.trim();
    const repetido = tipos.some((tipo) => nombreTipo(tipo).toLowerCase() === limpio.toLowerCase());

    if (!limpio) return setError("Ponle un nombre.");
    if (repetido) return setError("Ya tienes una con ese nombre.");

    crearMomento(limpio, dias);
    cerrar();
  }

  return (
    <div className="momentos" role="group" aria-label={titulo}>
      {tipos.map((tipo) => {
        const activo = dias.every((dia) => tiposDelDia(dia).includes(tipo));
        const nombreActual = nombreTipo(tipo);

        return (
          <div className="momento" key={tipo}>
            <button aria-pressed={activo} onClick={() => alternar(tipo, activo)}>
              {activo ? <Check size={14} /> : <Plus size={14} />} {nombreActual}
            </button>
            {editando && (
              <button
                className="boton-icono peligro"
                aria-label={`Borrar ${nombreActual} para siempre`}
                onClick={() => confirmar(tipo, () => borrarMomento(tipo))}
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        );
      })}

      {creando ? (
        <form className="fila" onSubmit={crear}>
          <input
            type="text"
            autoFocus
            maxLength={20}
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Recena, preentreno..."
            aria-label="Nombre de la comida personalizada"
          />
          <button className="boton-principal">Crear</button>
          <button type="button" onClick={cerrar}>Cancelar</button>
        </form>
      ) : (
        <button className="momento-nuevo" onClick={() => setCreando(true)}>
          <Plus size={14} /> Personalizada
        </button>
      )}
      {permitirBorrar && (tipos.length > 0 || editando) && (
        <button className="momento-nuevo" onClick={() => setEditando(!editando)}>
          {editando ? <Check size={14} /> : <Pencil size={14} />} {editando ? "Hecho" : "Editar"}
        </button>
      )}
      {error && <p className="mensaje-error" role="alert">{error}</p>}
    </div>
  );
}
