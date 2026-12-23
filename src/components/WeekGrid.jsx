import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { useUsuario } from "../context/useUsuario";
import { useComidas } from "../context/useComidas";
import calcularObjetivos from "../utils/calcularObjetivos";
import calcularPorcentaje from "../utils/calcularPorcentaje";
import calcularTotales from "../utils/calcularTotales";
import { comidasDelDia, DIAS } from "../utils/semana";
import Barra from "./Barra";
import BloqueTipoComida from "./BloqueTipoComida";
import SelectorMomentos from "./SelectorMomentos";

const HOY = DIAS[(new Date().getDay() + 6) % 7];

function TotalDia({ dia, nombre, unidad, valor, objetivo, avisarSiSePasa = false }) {
  const diferencia = Math.round(objetivo - valor);
  const sePasa = avisarSiSePasa && diferencia < 0;
  let mensaje = "Objetivo hecho";
  if (diferencia > 0) mensaje = `Te quedan ${diferencia} ${unidad}`;
  else if (sePasa) mensaje = `Te pasas ${-diferencia} ${unidad}`;
  else if (diferencia < 0) mensaje = `Objetivo hecho, +${-diferencia} ${unidad}`;
  let estado = diferencia > 0 ? "" : "bien";
  if (sePasa) estado = "pasado";

  return (
    <div className="total-dia">
      <span>
        <strong>{nombre}</strong> {Math.round(valor)} / {objetivo} {unidad}
      </span>
      <span className={`restante ${estado}`}>{mensaje}</span>
      <Barra
        nombre={`${nombre} del ${dia.toLowerCase()}`}
        porcentaje={calcularPorcentaje(valor, objetivo)}
        avisarSiSePasa={avisarSiSePasa}
      />
    </div>
  );
}

export default function WeekGrid() {
  const { usuario } = useUsuario();
  const { weekMeals, copiarDia, tiposDelDia } = useComidas();
  const [diaEditado, setDiaEditado] = useState(null);
  const objetivos = calcularObjetivos(usuario);

  function copiar(origen, destino) {
    const ocupado = comidasDelDia(weekMeals, destino).length > 0;
    if (ocupado && !window.confirm(`${destino} ya tiene comidas. ¿Las cambio por las de ${origen}?`)) return;
    copiarDia(origen, destino);
  }

  return (
    <>
      <div className="momentos-semana">
        <h2>Comidas de cada día</h2>
        <SelectorMomentos dias={DIAS} titulo="Comidas de toda la semana" permitirBorrar />
      </div>

      <div className="week-grid">
        {DIAS.map((dia) => {
          const comidas = comidasDelDia(weekMeals, dia);
          const totales = calcularTotales(comidas);

          return (
            <section className={dia === HOY ? "day-column hoy" : "day-column"} key={dia}>
              <div className="day-header">
                <h3>
                  {dia}
                  {dia === HOY && <small>Hoy</small>}
                </h3>
                <button
                  className="boton-icono"
                  aria-label={`Elegir comidas del ${dia.toLowerCase()}`}
                  aria-expanded={diaEditado === dia}
                  onClick={() => setDiaEditado(diaEditado === dia ? null : dia)}
                >
                  <SlidersHorizontal size={18} />
                </button>
                <select
                  className="selector-accion"
                  aria-label={`Copiar ${dia} a otro día`}
                  value=""
                  disabled={comidas.length === 0}
                  onChange={(e) => copiar(dia, e.target.value)}
                >
                  <option value="" disabled>Copiar a...</option>
                  {DIAS.filter((otro) => otro !== dia).map((otro) => (
                    <option key={otro}>{otro}</option>
                  ))}
                </select>
              </div>

              {diaEditado === dia && (
                <SelectorMomentos dias={[dia]} titulo={`Comidas del ${dia.toLowerCase()}`} />
              )}

              {tiposDelDia(dia).map((tipo) => (
                <BloqueTipoComida
                  key={tipo}
                  comidas={weekMeals[dia]?.[tipo] ?? []}
                  tipo={tipo}
                  dia={dia}
                />
              ))}

              <div className="totales-dia">
                <TotalDia
                  dia={dia}
                  nombre="Kcal"
                  unidad="kcal"
                  valor={totales.kcal}
                  objetivo={objetivos.kcal}
                  avisarSiSePasa={usuario.modo !== "Volumen"}
                />
                <TotalDia dia={dia} nombre="Proteínas" unidad="g" valor={totales.protein} objetivo={objetivos.proteinas} avisarSiSePasa />
                <TotalDia dia={dia} nombre="Hidratos" unidad="g" valor={totales.carbs} objetivo={objetivos.carbohidratos} avisarSiSePasa />
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
