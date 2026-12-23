import { useState, useRef, useEffect } from "react";
import {
  Apple,
  ArrowLeftRight,
  ChevronDown,
  ChevronUp,
  Coffee,
  Copy,
  CupSoda,
  Moon,
  Sandwich,
  Utensils,
  UtensilsCrossed,
} from "lucide-react";
import arrastrar from "../utils/arrastrar";
import calcularTotales from "../utils/calcularTotales";
import ComidaItem from "./ComidaItem";
import FiltroEtiquetas from "./FiltroEtiquetas";
import OpcionesDestino from "./OpcionesDestino";
import { useComidas } from "../context/useComidas";
import { useFiltroComidas } from "../hooks/useFiltroComidas";
import { useLocalStorage } from "../hooks/useLocalStorage";

const ICONOS = {
  desayuno: Coffee,
  almuerzo: Sandwich,
  comida: UtensilsCrossed,
  merienda: Apple,
  cena: Moon,
  batido: CupSoda,
};

export default function BloqueTipoComida({ comidas, tipo, dia }) {
  const { foodItems, weekMeals, añadirAlDia, copiarBloque, intercambiarBloques, nombreTipo } = useComidas();
  const [mostrarLista, setMostrarLista] = useState(false);
  const [mostrarComidas, setMostrarComidas] = useLocalStorage(`${dia}-${tipo}-mostrar`, false);
  const buscadorRef = useRef(null);
  const totales = calcularTotales(comidas);
  const Icono = ICONOS[tipo] ?? Utensils;
  const nombre = nombreTipo(tipo);
  const yaAñadidas = comidas.map((c) => c.id);
  const {
    texto: busqueda,
    setTexto: setBusqueda,
    etiqueta,
    setEtiqueta,
    opciones,
    filtradas: sugerencias,
  } = useFiltroComidas(foodItems.filter(({ id }) => !yaAñadidas.includes(id)));

  useEffect(() => {
    function handleClickOutside(event) {
      if (buscadorRef.current && !buscadorRef.current.contains(event.target)) {
        setMostrarLista(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  function copiar(e) {
    const [otroDia, otroTipo] = e.target.value.split("|");
    const destino = `${nombreTipo(otroTipo)} del ${otroDia.toLowerCase()}`;
    const ocupado = weekMeals[otroDia]?.[otroTipo]?.length > 0;
    if (ocupado && !window.confirm(`${destino} ya tiene comidas. ¿Las cambio por estas?`)) return;
    copiarBloque(dia, tipo, otroDia, otroTipo);
  }

  function intercambiar(e) {
    const [otroDia, otroTipo] = e.target.value.split("|");
    intercambiarBloques(dia, tipo, otroDia, otroTipo);
  }

  function empezarArrastre(e) {
    arrastrar(e, `${nombre} del ${dia.toLowerCase()}`, (otroDia, otroTipo) =>
      intercambiarBloques(dia, tipo, otroDia, otroTipo)
    );
  }

  function añadir(comida) {
    añadirAlDia(comida, dia, tipo);
    setBusqueda("");
  }

  return (
    <div className="meal-type" data-dia={dia} data-tipo={tipo}>
      <div className="titulo-comida-bloque">
        <h4 onPointerDown={empezarArrastre}>
          <Icono size={18} /> {nombre}
        </h4>
        <span>{comidas.length === 0 ? "Vacío" : `${Math.round(totales.kcal)} kcal`}</span>
        {comidas.length > 0 && (
          <>
            <label className="boton-icono selector-icono" title="Copiar a otra comida">
              <Copy size={18} />
              <select
                aria-label={`Copiar ${nombre.toLowerCase()} del ${dia.toLowerCase()} a otra`}
                value=""
                onChange={copiar}
              >
                <option value="" disabled>Copiar a...</option>
                <OpcionesDestino dia={dia} tipo={tipo} marcarVacios />
              </select>
            </label>
            <label className="boton-icono selector-icono" title="Intercambiar con otra comida">
              <ArrowLeftRight size={18} />
              <select
                aria-label={`Intercambiar ${nombre.toLowerCase()} del ${dia.toLowerCase()} con otra`}
                value=""
                onChange={intercambiar}
              >
                <option value="" disabled>Intercambiar con...</option>
                <OpcionesDestino dia={dia} tipo={tipo} marcarVacios />
              </select>
            </label>
          </>
        )}
        <button
          className="boton-icono"
          aria-expanded={mostrarComidas}
          aria-label={`${nombre} del ${dia.toLowerCase()}`}
          title={mostrarComidas ? "Ocultar comidas" : "Mostrar comidas"}
          onClick={() => setMostrarComidas(!mostrarComidas)}
        >
          {mostrarComidas ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
      </div>

      {mostrarComidas && (
        <div className="bloque-contenido">
          {comidas.map((item) => {
            const original = foodItems.find((f) => f.id === item.id);

            return (
              <ComidaItem key={item.uid} item={{ ...item, ...original }} dia={dia} tipo={tipo} />
            );
          })}

          <div className="buscador" ref={buscadorRef}>
            <input
              type="text"
              className="buscador-comida"
              value={busqueda}
              onFocus={() => setMostrarLista(true)}
              onChange={(e) => {
                setBusqueda(e.target.value);
                setMostrarLista(true);
              }}
              placeholder="Añadir una comida..."
              aria-label={`Buscar comida para ${nombre.toLowerCase()} del ${dia.toLowerCase()}`}
            />

            {mostrarLista && (
              <div className="lista-sugerencias">
                <FiltroEtiquetas opciones={opciones} elegida={etiqueta} onElegir={setEtiqueta} />
                <div className="opciones">
                  {sugerencias.length === 0 && (
                    <p>
                      {etiqueta
                        ? `No hay más con la etiqueta "${etiqueta}".`
                        : 'No hay más en tu lista. Añade una nueva desde el menú "Añadir comidas".'}
                    </p>
                  )}
                  {sugerencias.map((comida) => (
                    <button key={comida.id} className="opcion-comida" onClick={() => añadir(comida)}>
                      {comida.name}
                      <small>
                        {comida.kcal} kcal, {comida.protein} g proteínas, {comida.carbs} g hidratos
                        {comida.nota && `. ${comida.nota}`}
                      </small>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {comidas.length > 0 && (
            <p className="totals">
              Total: {Math.round(totales.kcal)} kcal, {Math.round(totales.protein)} g proteínas,{" "}
              {Math.round(totales.carbs)} g hidratos
            </p>
          )}
        </div>
      )}
    </div>
  );
}
