import { useEffect } from "react";
import { ArrowLeft, Printer } from "lucide-react";
import { useComidas } from "../context/useComidas";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useOpcionesHoja } from "../hooks/useOpcionesHoja";
import { ordenarPorNombre } from "../utils/etiquetas";
import planSacar, { envaseDe, ingredientePorDefecto, usoPorDia } from "../utils/planSacar";
import { comidasDeLaSemana, DIAS } from "../utils/semana";
import AjustesSacar from "./AjustesSacar";
import AlertaSobra from "./AlertaSobra";
import HojaSacar from "./HojaSacar";
import IngredienteSacar from "./IngredienteSacar";
import OpcionesHoja from "./OpcionesHoja";

const adaptarElegidos = (guardados) => (Array.isArray(guardados) ? guardados : null);

export default function PaginaSacar() {
  const { foodItems, weekMeals, tiposComida, tiposDelDia, nombreTipo } = useComidas();
  const { opciones, alternar } = useOpcionesHoja();
  const [elegidos, setElegidos] = useLocalStorage("ingredientesHoja", null, adaptarElegidos);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const semanaVacia = comidasDeLaSemana(weekMeals).length === 0;
  const tipos = [...new Set([...tiposComida.map(({ id }) => id), ...DIAS.flatMap(tiposDelDia)])].map(
    (id) => ({ id, nombre: nombreTipo(id) })
  );
  const columnas = tipos.filter(({ id }) => opciones.columnas.includes(id));
  const dias = DIAS.filter((dia) => opciones.dias.includes(dia));
  const enLaHoja = new Set(
    dias.flatMap((dia) => columnas.flatMap(({ id }) => weekMeals[dia]?.[id] ?? [])).map(({ id }) => id)
  );
  const alimentosDeLaHoja = ordenarPorNombre(foodItems).filter(({ id }) => enLaHoja.has(id));
  const planes = (elegidos ?? ingredientePorDefecto(foodItems))
    .map((elegido) => foodItems.find(({ id }) => id === elegido))
    .filter(Boolean)
    .map((alimento) => {
      const envase = envaseDe(alimento);
      return { alimento, envase, plan: planSacar(usoPorDia(weekMeals, alimento.id), envase) };
    });

  return (
    <main className="App pagina-sacar">
      <div className="no-imprimir">
        <a className="volver" href="#">
          <ArrowLeft size={16} /> Volver a la semana
        </a>
        <h1>Qué sacar y cuándo</h1>
      </div>

      <OpcionesHoja tipos={tipos} alimentos={alimentosDeLaHoja} opciones={opciones} onAlternar={alternar} />

      {planes.map(({ alimento, plan }) => (
        <AlertaSobra key={alimento.id} alimento={alimento} plan={plan} />
      ))}

      <div className="sacar">
        <div className="panel no-imprimir">
          {planes.length === 0 && (
            <p>No encuentro "Carne picada" en tu lista. Añádela o elige otro ingrediente en Ajustes.</p>
          )}
          {planes.map(({ alimento, envase, plan }) => (
            <IngredienteSacar key={alimento.id} alimento={alimento} envase={envase} plan={plan} />
          ))}
          <AjustesSacar elegidos={planes.map(({ alimento }) => alimento)} onCambiar={setElegidos} />
        </div>

        <div className="previsualizacion">
          <div className="previsualizacion-titulo no-imprimir">
            <h2>Vista previa</h2>
            <button
              className="boton-principal"
              disabled={semanaVacia}
              onClick={() => window.print()}
            >
              <Printer size={16} /> Imprimir
            </button>
          </div>
          <HojaSacar planes={planes} columnas={columnas} dias={dias} ocultos={opciones.ocultos} />
        </div>
      </div>
    </main>
  );
}
