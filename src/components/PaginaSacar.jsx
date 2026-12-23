import { useEffect } from "react";
import { Printer } from "lucide-react";
import { useComidas } from "../context/useComidas";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useOpcionesHoja } from "../hooks/useOpcionesHoja";
import { ordenarPorNombre } from "../utils/etiquetas";
import planSacar, {
  cantidadDoblable,
  envaseDe,
  esDoble,
  ingredientePorDefecto,
  usoConDoble,
  usoPorDia,
} from "../utils/planSacar";
import { comidasDeLaSemana, DIAS } from "../utils/semana";
import AjustesSacar from "./AjustesSacar";
import AlertaSobra from "./AlertaSobra";
import HojaSacar from "./HojaSacar";
import IngredienteSacar from "./IngredienteSacar";
import OpcionesHoja from "./OpcionesHoja";

const adaptarElegidos = (guardados) => (Array.isArray(guardados) ? guardados : null);

export default function PaginaSacar() {
  const { foodItems, weekMeals, tiposComida, tiposDelDia, nombreTipo, marcarAlimento } = useComidas();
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
      const doble = esDoble(alimento);
      const cena = cantidadDoblable(weekMeals, alimento.id);
      const uso = usoConDoble(usoPorDia(weekMeals, alimento.id), doble ? cena : 0);
      return { alimento, envase, doble, sePuedeDoblar: cena > 0, plan: planSacar(uso, envase) };
    });

  return (
    <main className="App pagina-sacar">
      <h1 className="no-imprimir">Qué sacar y cuándo</h1>

      <OpcionesHoja tipos={tipos} alimentos={alimentosDeLaHoja} opciones={opciones} onAlternar={alternar} />

      {planes.map(({ alimento, plan }) => (
        <AlertaSobra key={alimento.id} alimento={alimento} plan={plan} />
      ))}

      <div className="sacar">
        <div className="panel no-imprimir">
          {planes.length === 0 && (
            <p>No encuentro "Carne picada" en tu lista. Añádela o elige otro ingrediente en Ajustes.</p>
          )}
          {planes.map(({ alimento, envase, doble, sePuedeDoblar, plan }) => (
            <IngredienteSacar
              key={alimento.id}
              alimento={alimento}
              envase={envase}
              doble={doble}
              sePuedeDoblar={sePuedeDoblar}
              plan={plan}
              onDoblar={() => marcarAlimento(alimento.id, { diaDoble: !doble })}
            />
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
          <div className="mesa">
            <HojaSacar planes={planes} columnas={columnas} dias={dias} ocultos={opciones.ocultos} />
          </div>
        </div>
      </div>
    </main>
  );
}
