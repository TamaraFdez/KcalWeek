import { useLocalStorage } from "../hooks/useLocalStorage";
import { adaptarLista, adaptarSemana } from "../utils/datosAntiguos";
import {
  comidasDeLaSemana,
  crearTipo,
  DIAS,
  NOMBRES_TIPO,
  ordenarTipos,
  TIPOS_DE_BASE,
  TIPOS_INICIALES,
} from "../utils/semana";
import { ALIMENTOS_DEMO, crearSemanaDemo } from "../utils/datosDemo";
import { etiquetasEnUso, sumarEtiqueta } from "../utils/etiquetas";
import { ComidasContext } from "./useComidas";

const COMIDAS_INICIALES = [
  { id: "pollo", name: "Pollo", kcal: 165, protein: 31, carbs: 0, nota: "Ideal para la cena" },
  { id: "arroz", name: "Arroz", kcal: 130, protein: 2.7, carbs: 28, nota: "" },
];

const crearUid = (id) => `${id}-${Date.now()}-${Math.random()}`;

const quitarDatosDelDia = ({ id, name, kcal, protein, carbs, nota, etiquetas, porUnidad }) => ({
  id,
  name,
  kcal,
  protein,
  carbs,
  nota,
  etiquetas,
  porUnidad,
});

function cambiarBloque(semana, dia, tipo, cambio) {
  return {
    ...semana,
    [dia]: { ...semana[dia], [tipo]: cambio(semana[dia]?.[tipo] ?? []) },
  };
}

function cambiarSemana(semana, cambio) {
  let nueva = semana;

  for (const dia in semana) {
    for (const tipo in semana[dia]) {
      nueva = cambiarBloque(nueva, dia, tipo, cambio);
    }
  }

  return nueva;
}

export default function ComidasProvider({ children }) {
  const [foodItems, setFoodItems] = useLocalStorage("foodItems", COMIDAS_INICIALES, adaptarLista);
  const [weekMeals, setWeekMeals] = useLocalStorage("weekMeals", {}, adaptarSemana);
  const [momentos, setMomentos] = useLocalStorage("momentos", {});
  const [tiposComida, setTiposComida] = useLocalStorage("tiposComida", TIPOS_DE_BASE);
  const [semanasGuardadas, setSemanasGuardadas] = useLocalStorage("semanasGuardadas", []);

  const tipos = tiposComida.map(({ id }) => id);

  function tiposDelDia(dia) {
    const activos = momentos[dia] ?? TIPOS_INICIALES;
    const guardados = Object.keys(weekMeals[dia] ?? {});
    return [...new Set([...tipos, ...guardados])].filter(
      (tipo) =>
        (tipos.includes(tipo) && activos.includes(tipo)) || weekMeals[dia]?.[tipo]?.length > 0
    );
  }

  function nombreTipo(tipo) {
    return tiposComida.find(({ id }) => id === tipo)?.nombre ?? NOMBRES_TIPO[tipo] ?? tipo;
  }

  function crearMomento(nombre, dias) {
    const nuevo = crearTipo(nombre);
    setTiposComida((prev) => ordenarTipos([...prev, nuevo]));
    cambiarMomento(dias, nuevo.id, true);
  }

  function borrarMomento(id) {
    cambiarMomento(DIAS, id, false);
    setTiposComida((prev) => prev.filter((tipo) => tipo.id !== id));
  }

  function cambiarMomento(dias, tipo, activo) {
    const nuevos = dias.map((dia) => {
      const otros = tiposDelDia(dia).filter((otro) => otro !== tipo);
      return [dia, activo ? [...otros, tipo] : otros];
    });
    setMomentos((prev) => ({ ...prev, ...Object.fromEntries(nuevos) }));

    if (!activo) {
      setWeekMeals((prev) =>
        dias.reduce((semana, dia) => cambiarBloque(semana, dia, tipo, () => []), prev)
      );
    }
  }

  function limpiarComida({
    name,
    kcal,
    protein,
    carbs,
    nota = "",
    porUnidad = false,
    etiquetas = [],
    etiquetaNueva = "",
  }) {
    return {
      name: name.trim(),
      kcal: Number(kcal) || 0,
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      nota,
      porUnidad,
      etiquetas: sumarEtiqueta(etiquetas, etiquetaNueva, etiquetasEnUso(foodItems)),
    };
  }

  function agregarComida(datos) {
    const comida = limpiarComida(datos);
    const id = `${comida.name.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`;
    const nueva = { id, ...comida };

    setFoodItems((prev) => [...prev, nueva]);
  }

  function editarComida({ id, ...datos }) {
    const comida = limpiarComida(datos);
    const actualizar = (items) =>
      items.map((item) => (item.id === id ? { ...item, ...comida } : item));

    setFoodItems(actualizar);
    setWeekMeals((prev) => cambiarSemana(prev, actualizar));
  }

  function marcarAlimento(id, cambios) {
    setFoodItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...cambios } : item)));
  }

  function borrarEtiqueta(etiqueta) {
    const quitar = (items) =>
      items.map((item) =>
        item.etiquetas?.includes(etiqueta)
          ? { ...item, etiquetas: item.etiquetas.filter((otra) => otra !== etiqueta) }
          : item
      );

    setFoodItems(quitar);
    setWeekMeals((prev) => cambiarSemana(prev, quitar));
  }

  function borrarComida(id) {
    const quitar = (items) => items.filter((item) => item.id !== id);

    setFoodItems(quitar);
    setWeekMeals((prev) => cambiarSemana(prev, quitar));
  }

  function añadirAlDia(comida, dia, tipo) {
    const nueva = {
      ...comida,
      uid: crearUid(comida.id),
      grams: 100,
      unidades: 1,
    };

    setWeekMeals((prev) =>
      cambiarBloque(prev, dia, tipo, (items) =>
        items.some((item) => item.id === comida.id) ? items : [...items, nueva]
      )
    );
  }

  function quitarDelDia(dia, tipo, uid) {
    setWeekMeals((prev) =>
      cambiarBloque(prev, dia, tipo, (items) => items.filter((item) => item.uid !== uid))
    );
  }

  function cambiarCantidad(dia, tipo, uid, valor) {
    const cambio = ({ porUnidad }) =>
      porUnidad ? { unidades: Number(valor) || 0 } : { grams: parseInt(valor) || 0 };

    setWeekMeals((prev) =>
      cambiarBloque(prev, dia, tipo, (items) =>
        items.map((item) =>
          item.uid === uid ? { ...item, ...cambio(item) } : item
        )
      )
    );
  }

  function moverComida({ uid, fromDia, fromTipo }, dia, tipo) {
    setWeekMeals((prev) => {
      const comida = prev[fromDia]?.[fromTipo]?.find((item) => item.uid === uid);
      if (!comida) return prev;

      const sinComida = cambiarBloque(prev, fromDia, fromTipo, (items) =>
        items.filter((item) => item.uid !== uid)
      );
      return cambiarBloque(sinComida, dia, tipo, (items) => [...items, comida]);
    });
  }

  function intercambiarBloques(diaOrigen, tipoOrigen, diaDestino, tipoDestino) {
    setWeekMeals((prev) => {
      const origen = prev[diaOrigen]?.[tipoOrigen] ?? [];
      const destino = prev[diaDestino]?.[tipoDestino] ?? [];
      if (origen.length === 0) return prev;

      const conDestino = cambiarBloque(prev, diaOrigen, tipoOrigen, () => destino);
      return cambiarBloque(conDestino, diaDestino, tipoDestino, () => origen);
    });
  }

  const copiar = (items) => items.map((item) => ({ ...item, uid: crearUid(item.id) }));

  function copiarBloque(diaOrigen, tipoOrigen, diaDestino, tipoDestino) {
    const copia = copiar(weekMeals[diaOrigen]?.[tipoOrigen] ?? []);
    if (copia.length === 0) return;
    setWeekMeals((prev) => cambiarBloque(prev, diaDestino, tipoDestino, () => copia));
  }

  function copiarDia(origen, destino) {
    const copia = Object.fromEntries(
      tiposDelDia(origen).map((tipo) => [tipo, copiar(weekMeals[origen]?.[tipo] ?? [])])
    );

    setWeekMeals((prev) => ({ ...prev, [destino]: copia }));
    setMomentos((prev) => ({ ...prev, [destino]: tiposDelDia(origen) }));
  }

  function vaciarSemana() {
    setWeekMeals({});
  }

  function guardarSemana(nombre, objetivos) {
    const guardada = { id: `semana-${Date.now()}`, nombre, ...objetivos, momentos, tiposComida, semana: weekMeals };
    setSemanasGuardadas((prev) => [guardada, ...prev]);
  }

  function restaurarSemana({ semana, momentos: guardados = {}, tiposComida: tiposGuardados = [] }) {
    const actuales = new Map(foodItems.map((comida) => [comida.id, comida]));
    const borradas = new Map(
      comidasDeLaSemana(semana)
        .filter(({ id }) => !actuales.has(id))
        .map((item) => [item.id, quitarDatosDelDia(item)])
    );

    setMomentos(guardados);
    const seUsa = ({ id }) =>
      DIAS.some((dia) => guardados[dia]?.includes(id) || semana[dia]?.[id]?.length > 0);
    setTiposComida((prev) =>
      ordenarTipos([
        ...prev,
        ...tiposGuardados.filter((tipo) => seUsa(tipo) && !prev.some(({ id }) => id === tipo.id)),
      ])
    );
    setFoodItems((prev) => [...prev, ...borradas.values()]);
    setWeekMeals(
      cambiarSemana(semana, (items) =>
        items.map((item) => ({ ...item, ...actuales.get(item.id) }))
      )
    );
  }

  function borrarSemana(id) {
    setSemanasGuardadas((prev) => prev.filter((guardada) => guardada.id !== id));
  }

  function cargarDemo() {
    setFoodItems((prev) => [
      ...prev,
      ...ALIMENTOS_DEMO.filter((demo) => !prev.some(({ id }) => id === demo.id)),
    ]);
    if (comidasDeLaSemana(weekMeals).length === 0) setWeekMeals(crearSemanaDemo());
  }

  function importarComidas(copia) {
    setFoodItems(copia.foodItems);
    setWeekMeals(copia.weekMeals);
    setMomentos(copia.momentos ?? {});
    setTiposComida(copia.tiposComida ?? TIPOS_DE_BASE);
    setSemanasGuardadas(copia.semanasGuardadas);
  }

  return (
    <ComidasContext.Provider
      value={{
        foodItems,
        weekMeals,
        momentos,
        tiposComida,
        tipos,
        semanasGuardadas,
        tiposDelDia,
        nombreTipo,
        cambiarMomento,
        crearMomento,
        borrarMomento,
        agregarComida,
        editarComida,
        borrarComida,
        borrarEtiqueta,
        marcarAlimento,
        añadirAlDia,
        quitarDelDia,
        cambiarCantidad,
        moverComida,
        intercambiarBloques,
        copiarBloque,
        copiarDia,
        vaciarSemana,
        guardarSemana,
        restaurarSemana,
        borrarSemana,
        importarComidas,
        cargarDemo,
      }}
    >
      {children}
    </ComidasContext.Provider>
  );
}
