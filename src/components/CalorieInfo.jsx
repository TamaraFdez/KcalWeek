import { useUsuario } from "../context/useUsuario";
import { useComidas } from "../context/useComidas";
import calcularObjetivos from "../utils/calcularObjetivos";
import calcularTotales from "../utils/calcularTotales";
import { comidasDeLaSemana } from "../utils/semana";
import BarraProgreso from "./BarraProgreso";

const rango = ([minimo, maximo], dias = 1) => `${minimo * dias}-${maximo * dias} g`;

export default function CalorieInfo() {
  const { usuario } = useUsuario();
  const { weekMeals } = useComidas();
  const objetivos = calcularObjetivos(usuario);
  const totales = calcularTotales(comidasDeLaSemana(weekMeals));

  return (
    <section className="calorie-info">
      <h2>Tu semana en {objetivos.titulo.toLowerCase()}</h2>

      <BarraProgreso nombre="Kcal" valor={totales.kcal} objetivo={objetivos.kcal * 7} unidad=" kcal" avisarSiSePasa={usuario.modo !== "Volumen"}>
        Objetivo diario: {objetivos.kcal} kcal
      </BarraProgreso>

      <BarraProgreso nombre="Proteínas" valor={totales.protein} objetivo={objetivos.proteinas * 7} unidad=" g" avisarSiSePasa>
        Objetivo diario: {objetivos.proteinas} g. Recomendado:{" "}
        {rango(objetivos.proteinasRecomendadas)} al día,{" "}
        {rango(objetivos.proteinasRecomendadas, 7)} a la semana
      </BarraProgreso>

      <BarraProgreso nombre="Carbohidratos" valor={totales.carbs} objetivo={objetivos.carbohidratos * 7} unidad=" g" avisarSiSePasa>
        Objetivo diario: {objetivos.carbohidratos} g. Recomendado:{" "}
        {rango(objetivos.carbohidratosRecomendados)} al día,{" "}
        {rango(objetivos.carbohidratosRecomendados, 7)} a la semana
      </BarraProgreso>
    </section>
  );
}
