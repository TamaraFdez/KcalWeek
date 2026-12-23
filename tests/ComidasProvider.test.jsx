import { StrictMode } from "react";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import ComidasProvider from "../src/context/ComidasProvider";
import { useComidas } from "../src/context/useComidas";

let hook;
const ahora = () => hook.result.current;
const hacer = (accion) => act(() => accion(ahora()));
const ids = (dia, tipo) => (ahora().weekMeals[dia]?.[tipo] ?? []).map(({ id }) => id);

beforeEach(() => {
  hook = renderHook(useComidas, {
    wrapper: ({ children }) => (
      <StrictMode>
        <ComidasProvider>{children}</ComidasProvider>
      </StrictMode>
    ),
  });
  const [pollo, arroz] = ahora().foodItems;
  hacer((c) => c.añadirAlDia(pollo, "Lunes", "comida"));
  hacer((c) => c.añadirAlDia(arroz, "Lunes", "comida"));
});

describe("comidas del día", () => {
  it("no repite una comida en el mismo bloque", () => {
    hacer((c) => c.añadirAlDia(c.foodItems[0], "Lunes", "comida"));
    expect(ids("Lunes", "comida")).toEqual(["pollo", "arroz"]);
  });

  it("cambia los gramos y quita solo esa comida", () => {
    const [{ uid }] = ahora().weekMeals.Lunes.comida;
    hacer((c) => c.cambiarCantidad("Lunes", "comida", uid, "250"));
    expect(ahora().weekMeals.Lunes.comida.map(({ grams }) => grams)).toEqual([250, 100]);
    hacer((c) => c.quitarDelDia("Lunes", "comida", uid));
    expect(ids("Lunes", "comida")).toEqual(["arroz"]);
  });

  it("mueve una comida e intercambia bloques", () => {
    const [{ uid }] = ahora().weekMeals.Lunes.comida;
    hacer((c) => c.moverComida({ uid, fromDia: "Lunes", fromTipo: "comida" }, "Martes", "cena"));
    expect([ids("Lunes", "comida"), ids("Martes", "cena")]).toEqual([["arroz"], ["pollo"]]);
    hacer((c) => c.intercambiarBloques("Lunes", "comida", "Martes", "cena"));
    expect([ids("Lunes", "comida"), ids("Martes", "cena")]).toEqual([["pollo"], ["arroz"]]);
  });

  it("copia un día sin compartir los uid", () => {
    hacer((c) => c.copiarDia("Lunes", "Viernes"));
    expect(ids("Viernes", "comida")).toEqual(["pollo", "arroz"]);
    expect(ahora().weekMeals.Viernes.comida[0].uid).not.toBe(ahora().weekMeals.Lunes.comida[0].uid);
  });
});

describe("momentos del día", () => {
  const TODA = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

  it("empieza con desayuno, comida, cena y batido", () => {
    expect(ahora().tiposDelDia("Lunes")).toEqual(["desayuno", "comida", "cena", "batido"]);
    expect(ahora().tipos).toEqual(["desayuno", "comida", "cena", "batido"]);
  });

  it("se añaden en su orden, en un día o en todos", () => {
    hacer((c) => c.crearMomento("Merienda", ["Lunes"]));
    expect(ahora().tiposDelDia("Lunes")).toEqual(["desayuno", "comida", "merienda", "cena", "batido"]);
    expect(ahora().tiposDelDia("Martes")).not.toContain("merienda");
    hacer((c) => c.cambiarMomento(TODA, "merienda", true));
    expect(TODA.every((dia) => ahora().tiposDelDia(dia).includes("merienda"))).toBe(true);
  });

  it("al quitar uno se van sus comidas", () => {
    hacer((c) => c.cambiarMomento(["Lunes"], "comida", false));
    expect(ahora().tiposDelDia("Lunes")).toEqual(["desayuno", "cena", "batido"]);
    expect(ids("Lunes", "comida")).toEqual([]);
  });

  it("los personalizados se crean, se guardan con la semana y se borran", () => {
    hacer((c) => c.crearMomento("Recena", ["Lunes"]));
    const { id } = ahora().tiposComida.at(-1);
    expect(ahora().nombreTipo(id)).toBe("Recena");
    expect(ahora().tiposDelDia("Lunes")).toContain(id);
    expect(ahora().tiposDelDia("Martes")).not.toContain(id);

    hacer((c) => c.añadirAlDia(c.foodItems[0], "Lunes", id));
    hacer((c) => c.guardarSemana("A", { modo: "Volumen", proteinas: "1", carbohidratos: "1" }));
    hacer((c) => c.borrarMomento(id));
    expect(ahora().tipos).not.toContain(id);
    expect(ids("Lunes", id)).toEqual([]);

    hacer((c) => c.restaurarSemana(c.semanasGuardadas[0]));
    expect(ahora().nombreTipo(id)).toBe("Recena");
    expect(ids("Lunes", id)).toEqual(["pollo"]);
  });

  it("los de base también se borran y vuelven a su sitio al crearlos", () => {
    hacer((c) => c.borrarMomento("comida"));
    expect(ahora().tiposDelDia("Lunes")).toEqual(["desayuno", "cena", "batido"]);
    expect(ahora().tipos).not.toContain("comida");

    hacer((c) => c.crearMomento("comida", ["Lunes"]));
    expect(ahora().tiposDelDia("Lunes")).toEqual(["desayuno", "comida", "cena", "batido"]);
  });

  it("restaurar una semana solo recupera los borrados que usaba", () => {
    hacer((c) => c.guardarSemana("A", { modo: "Volumen", proteinas: "1", carbohidratos: "1" }));
    hacer((c) => c.borrarMomento("comida"));
    hacer((c) => c.borrarMomento("batido"));
    hacer((c) => c.restaurarSemana(c.semanasGuardadas[0]));
    expect(ahora().tipos).toContain("comida");
    expect(ahora().tipos).not.toContain("batido");
  });

  it("se copian con el día y se guardan con la semana", () => {
    hacer((c) => c.crearMomento("Merienda", ["Lunes"]));
    hacer((c) => c.copiarDia("Lunes", "Martes"));
    expect(ahora().tiposDelDia("Martes")).toContain("merienda");
    hacer((c) => c.guardarSemana("A", { modo: "Volumen", proteinas: "1", carbohidratos: "1" }));
    hacer((c) => c.cambiarMomento(TODA, "merienda", false));
    hacer((c) => c.restaurarSemana(c.semanasGuardadas[0]));
    expect(ahora().tiposDelDia("Lunes")).toContain("merienda");
  });
});

describe("lista de comidas", () => {
  it("guarda decimales y no repite el id", () => {
    const pan = { name: " Pan ", kcal: "250", protein: "2.7", carbs: "50", nota: "" };
    hacer((c) => c.agregarComida(pan));
    expect(ahora().foodItems.at(-1)).toMatchObject({ name: "Pan", protein: 2.7 });
  });

  it("al editar o borrar cambia también la semana", () => {
    hacer((c) => c.editarComida({ ...c.foodItems[0], kcal: 999 }));
    expect(ahora().weekMeals.Lunes.comida[0]).toMatchObject({ kcal: 999, grams: 100 });
    hacer((c) => c.borrarComida("pollo"));
    expect(ids("Lunes", "comida")).toEqual(["arroz"]);
  });
});

describe("semanas guardadas", () => {
  const objetivos = { modo: "Volumen", proteinas: "150", carbohidratos: "400" };

  it("recupera la semana y las comidas borradas, con los valores al día", () => {
    hacer((c) => c.guardarSemana("Volumen", objetivos));
    hacer((c) => c.borrarComida("pollo"));
    hacer((c) => c.editarComida({ ...c.foodItems[0], kcal: 140 }));
    hacer((c) => c.vaciarSemana());
    expect(ahora().weekMeals).toEqual({});

    expect(ahora().semanasGuardadas[0]).toMatchObject({ nombre: "Volumen", ...objetivos });
    hacer((c) => c.restaurarSemana(c.semanasGuardadas[0]));
    expect(ids("Lunes", "comida")).toEqual(["pollo", "arroz"]);
    expect(ahora().weekMeals.Lunes.comida[1].kcal).toBe(140);
    expect(ahora().foodItems.map(({ id }) => id)).toEqual(["arroz", "pollo"]);
    expect(ahora().foodItems[1]).not.toHaveProperty("uid");
  });

  it("se borran", () => {
    hacer((c) => c.guardarSemana("A", objetivos));
    hacer((c) => c.borrarSemana(c.semanasGuardadas[0].id));
    expect(ahora().semanasGuardadas).toEqual([]);
  });
});

describe("datos de ejemplo", () => {
  it("se añaden sin repetirse ni tocar la semana que hay", () => {
    const antes = ahora().weekMeals;
    hacer((c) => c.cargarDemo());
    const total = ahora().foodItems.length;
    hacer((c) => c.cargarDemo());
    expect(ahora().foodItems).toHaveLength(total);
    expect(ahora().foodItems[0].id).toBe("pollo");
    expect(ahora().weekMeals).toBe(antes);
  });

  it("rellenan la semana si está vacía", () => {
    hacer((c) => c.vaciarSemana());
    hacer((c) => c.cargarDemo());
    expect(ids("Miércoles", "comida")).toEqual(["demo-paella"]);
  });
});

it("borrar una etiqueta la quita de los alimentos sin borrarlos", () => {
  hacer((c) => c.cargarDemo());
  const total = ahora().foodItems.length;
  hacer((c) => c.borrarEtiqueta("Pescado"));
  expect(ahora().foodItems).toHaveLength(total);
  expect(ahora().foodItems.some(({ etiquetas }) => etiquetas?.includes("Pescado"))).toBe(false);
  expect(ahora().foodItems.find(({ id }) => id === "demo-merluza").etiquetas).toEqual(["Congelado"]);
});
