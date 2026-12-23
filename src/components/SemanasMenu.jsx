import { useRef, useState } from "react";
import { Download, ListPlus, RotateCcw, Save, Trash2, Upload } from "lucide-react";
import { useComidas } from "../context/useComidas";
import { useUsuario } from "../context/useUsuario";
import { gradoElegido, nombreModo } from "../utils/calcularObjetivos";
import cambiarUsuario from "../utils/cambiarUsuario";
import { crearCopia, leerCopia } from "../utils/copiaSeguridad";
import { ALIMENTOS_DEMO } from "../utils/datosDemo";
import { comidasDeLaSemana } from "../utils/semana";

function descargar(nombre, contenido) {
  const url = URL.createObjectURL(new Blob([contenido], { type: "application/json" }));
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  URL.revokeObjectURL(url);
}

export default function SemanasMenu() {
  const { usuario, setUsuario } = useUsuario();
  const {
    foodItems,
    weekMeals,
    momentos,
    tiposComida,
    semanasGuardadas,
    guardarSemana,
    restaurarSemana,
    borrarSemana,
    vaciarSemana,
    importarComidas,
    cargarDemo,
  } = useComidas();
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const archivoRef = useRef(null);
  const semanaVacia = comidasDeLaSemana(weekMeals).length === 0;

  const demoCargada = ALIMENTOS_DEMO.every((demo) => foodItems.some(({ id }) => id === demo.id));

  function avisar(mensaje) {
    setError("");
    setAviso(mensaje);
  }

  function guardar(e) {
    e.preventDefault();
    const { modo, proteinas, carbohidratos } = usuario;
    const titulo = nombre.trim() || `Semana del ${new Date().toLocaleDateString("es-ES")}`;
    guardarSemana(titulo, { modo, grado: gradoElegido(usuario), proteinas, carbohidratos });
    setNombre("");
    avisar(`"${titulo}" guardada.`);
  }

  function restaurar(guardada) {
    if (!semanaVacia && !window.confirm(`¿Cambiar la semana actual por "${guardada.nombre}"?`)) return;
    const { modo, grado = "moderado", proteinas, carbohidratos } = guardada;
    restaurarSemana(guardada);
    setUsuario((prev) => ({
      ...cambiarUsuario(cambiarUsuario(prev, "modo", modo), "grado", grado),
      proteinas,
      carbohidratos,
    }));
    avisar(`"${guardada.nombre}" restaurada.`);
  }

  function borrar({ id, nombre }) {
    if (window.confirm(`¿Borrar "${nombre}" de tus semanas guardadas?`)) borrarSemana(id);
  }

  function vaciar() {
    if (!window.confirm("¿Quitar todas las comidas de la semana?")) return;
    vaciarSemana();
    avisar("La semana está vacía.");
  }

  function ponerDemo() {
    cargarDemo();
    avisar(
      semanaVacia
        ? "Alimentos y semana de ejemplo añadidos."
        : "Alimentos de ejemplo añadidos. Tu semana sigue igual."
    );
  }

  function borrarTodo() {
    const aviso =
      "Se borran tus datos, tus alimentos, tu semana y tus semanas guardadas. No se puede deshacer, salvo que tengas una copia descargada. ¿Borrar todo?";
    if (!window.confirm(aviso)) return;
    localStorage.clear();
    window.location.reload();
  }

  function exportar() {
    const fecha = new Date().toISOString().slice(0, 10);
    descargar(
      `kcalweek-${fecha}.json`,
      crearCopia({
        usuario,
        foodItems,
        weekMeals,
        momentos,
        tiposComida,
        semanasGuardadas,
      })
    );
    avisar("Copia descargada.");
  }

  async function importar(e) {
    const [archivo] = e.target.files;
    e.target.value = "";
    if (!archivo) return;

    try {
      const copia = leerCopia(await archivo.text());
      if (!window.confirm("La copia sustituye todo lo que tienes ahora. ¿Seguir?")) return;
      importarComidas(copia);
      setUsuario((prev) => ({ ...prev, grados: {}, ...copia.usuario }));
      avisar("Copia restaurada.");
    } catch (err) {
      setAviso("");
      setError(err.message);
    }
  }

  return (
    <div className="panel">
      <h2>Mis semanas</h2>

      {error && <p className="mensaje-error" role="alert">{error}</p>}
      {aviso && <p className="mensaje-ok" role="status">{aviso}</p>}

      <form onSubmit={guardar}>
        <label htmlFor="nombre-semana">Guardar la semana actual</label>
        <div className="fila">
          <input
            id="nombre-semana"
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Semana de déficit..."
          />
          <button className="boton-principal" disabled={semanaVacia}>
            <Save size={16} /> Guardar
          </button>
        </div>
      </form>

      {semanasGuardadas.length === 0 ? (
        <p>Todavía no has guardado ninguna semana.</p>
      ) : (
        <ul className="lista-panel">
          {semanasGuardadas.map((guardada) => (
            <li key={guardada.id}>
              <div className="lista-texto">
                <strong>{guardada.nombre}</strong>
                <small>
                  {nombreModo(guardada.modo, guardada.grado)}, {guardada.proteinas} g de proteínas y{" "}
                  {guardada.carbohidratos} g de hidratos al día
                </small>
              </div>
              <button onClick={() => restaurar(guardada)}>
                <RotateCcw size={16} /> Restaurar
              </button>
              <button
                className="boton-icono peligro"
                aria-label={`Borrar ${guardada.nombre}`}
                onClick={() => borrar(guardada)}
              >
                <Trash2 size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <button onClick={vaciar} disabled={semanaVacia}>
        <Trash2 size={16} /> Vaciar la semana actual
      </button>

      <h2 className="panel-separado">Copia de seguridad</h2>
      <p>Guarda en un archivo tus datos, tus comidas y tus semanas.</p>
      <div className="campos dos">
        <button onClick={exportar}>
          <Download size={16} /> Descargar copia
        </button>
        <button onClick={() => archivoRef.current.click()}>
          <Upload size={16} /> Restaurar copia
        </button>
      </div>
      <input
        ref={archivoRef}
        type="file"
        accept="application/json,.json"
        aria-label="Archivo de la copia"
        onChange={importar}
        hidden
      />

      <h2 className="panel-separado">Datos de ejemplo</h2>
      <p>Alimentos con etiquetas para probar los filtros. No cambian los tuyos.</p>
      <button onClick={ponerDemo} disabled={demoCargada}>
        <ListPlus size={16} /> Cargar datos de ejemplo
      </button>

      <h2 className="panel-separado">Empezar de cero</h2>
      <button className="boton-peligro" onClick={borrarTodo}>
        <Trash2 size={16} /> Borrar todos mis datos
      </button>
    </div>
  );
}
