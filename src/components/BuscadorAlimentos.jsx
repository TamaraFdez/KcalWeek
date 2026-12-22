import { useState } from "react";
import { Search } from "lucide-react";
import { buscarAlimentos } from "../api/openFoodFacts";

export default function BuscadorAlimentos({ onElegir }) {
  const [texto, setTexto] = useState("");
  const [resultados, setResultados] = useState(null);
  const [error, setError] = useState("");
  const [buscando, setBuscando] = useState(false);

  async function buscar(e) {
    e.preventDefault();
    if (!texto.trim()) return;

    setError("");
    setResultados(null);
    setBuscando(true);

    try {
      setResultados(await buscarAlimentos(texto));
    } catch (err) {
      setError(err.message);
    } finally {
      setBuscando(false);
    }
  }

  function elegir(alimento) {
    onElegir(alimento);
    setResultados(null);
    setTexto("");
  }

  return (
    <form onSubmit={buscar}>
      <label htmlFor="buscar-alimento">Buscar un alimento (opcional)</label>
      <div className="fila">
        <input
          id="buscar-alimento"
          type="search"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Yogur griego..."
        />
        <button disabled={buscando}>
          <Search size={16} /> {buscando ? "Buscando..." : "Buscar"}
        </button>
      </div>

      {error && <p className="mensaje-error" role="alert">{error}</p>}
      {resultados?.length === 0 && <p>No hay resultados. Puedes añadirlo a mano.</p>}

      {resultados?.length > 0 && (
        <div className="resultados-alimentos">
          {resultados.map((alimento) => (
            <button
              type="button"
              className="opcion-comida"
              key={alimento.codigo}
              onClick={() => elegir(alimento)}
            >
              {alimento.name}
              <small>
                {alimento.nota && `${alimento.nota}. `}
                {alimento.kcal} kcal, {alimento.protein} g proteínas, {alimento.carbs} g hidratos
              </small>
            </button>
          ))}
        </div>
      )}

      <small>
        Datos de <a href="https://es.openfoodfacts.org" target="_blank" rel="noreferrer">Open Food Facts</a>
      </small>
    </form>
  );
}
