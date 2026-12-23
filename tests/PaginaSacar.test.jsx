import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../src/App";
import ComidasProvider from "../src/context/ComidasProvider";
import UsuarioProvider from "../src/context/UsuarioProvider";
import calcularTotales from "../src/utils/calcularTotales";
import { crearCopia, leerCopia } from "../src/utils/copiaSeguridad";
import planSacar, { esDoble, ingredientePorDefecto, usoPorDia } from "../src/utils/planSacar";

const carne = { id: "carne", name: "Carne picada", kcal: 200, protein: 20, carbs: 0, nota: "" };
const arroz = { id: "arroz", name: "Arroz", kcal: 130, protein: 2.7, carbs: 28, nota: "" };
const semana = {
  Lunes: { comida: [{ ...carne, uid: "a", grams: 200 }] },
  Martes: { cena: [{ ...carne, uid: "b", grams: 200 }] },
  Miércoles: { comida: [{ ...carne, uid: "c", grams: 60 }], cena: [{ ...carne, uid: "d", grams: 40 }] },
};
const leer = (clave) => JSON.parse(localStorage.getItem(clave));

function abrir(alimentos = [carne, arroz], comidas = semana) {
  localStorage.setItem("foodItems", JSON.stringify(alimentos));
  localStorage.setItem("weekMeals", JSON.stringify(comidas));
  render(
    <UsuarioProvider>
      <ComidasProvider>
        <App />
      </ComidasProvider>
    </UsuarioProvider>
  );
  return userEvent.setup();
}

beforeEach(() => {
  window.scrollTo = () => Promise.resolve();
});

afterEach(() => {
  window.location.hash = "";
});

describe("planSacar", () => {
  const resumen = (uso, envase) =>
    planSacar(uso, envase).map(({ dia, envases, sobra }) => [dia, envases, sobra]);

  it("con 200, 200 y 100 g y envases de 250 g solo se saca lunes y martes", () => {
    const uso = usoPorDia(semana, "carne");
    expect(uso).toMatchObject({ Lunes: 200, Martes: 200, Miércoles: 100, Jueves: 0 });
    expect(resumen(uso, 250)).toEqual([["Lunes", 1, 50], ["Martes", 1, 100], ["Miércoles", 0, 0]]);
  });

  it("calcula lo mismo que su semana hecha a mano: lunes, martes y viernes x3", () => {
    const uso = { Lunes: 200, Martes: 200, Miércoles: 100, Viernes: 550, Sábado: 200 };
    const sacar = planSacar(uso, 250).filter(({ envases }) => envases > 0);
    expect(sacar.map(({ dia, envases }) => [dia, envases])).toEqual([["Lunes", 1], ["Martes", 1], ["Viernes", 3]]);
  });

  it("saca varios envases si con uno no llega", () => {
    expect(resumen({ Lunes: 600, Domingo: 150 }, 250)).toEqual([["Lunes", 3, 150], ["Domingo", 0, 0]]);
  });

  it("no pide un envase de más por los decimales", () => {
    expect(resumen({ Lunes: 0.1, Martes: 0.2 }, 0.3)).toEqual([["Lunes", 1, 0.2], ["Martes", 0, 0]]);
  });

  it.each([[0], [undefined], [-5], [NaN]])("sin un envase válido (%o) no hay plan", (envase) => {
    expect(planSacar({ Lunes: 100 }, envase)).toEqual([]);
  });
});

describe("página de qué sacar", () => {
  const irASacar = () =>
    act(() => {
      window.location.hash = "sacar";
      window.dispatchEvent(new Event("hashchange"));
    });
  const sacar = () => screen.queryByRole("list", { name: "Días que hay que sacar" })?.textContent;
  const filas = () =>
    within(screen.getByRole("article")).getAllByRole("row").slice(1).map((fila) =>
      [...fila.children].map((celda) => celda.textContent)
    );

  it("sale lista para imprimir con la carne picada y envases de 250 g", async () => {
    const usuario = abrir();
    irASacar();
    expect(sacar()).toBe("Carne picada: Lunes, Martes");
    expect(filas()).toHaveLength(7);
    expect(filas().slice(0, 4)).toEqual([
      ["Lunes", "200 g Carne picada", ""],
      ["Martes", "", "200 g Carne picada"],
      ["Miércoles", "60 g Carne picada", "40 g Carne picada"],
      ["Jueves", "", ""],
    ]);
    const usos = within(screen.getByRole("list", { name: "Lo que usas y sacas cada día" })).getAllByRole("listitem");
    expect(usos.map((uso) => uso.textContent)).toEqual([
      "Lunes usas 200 g Saca 1",
      "Martes usas 200 g Saca 1",
      "Miércoles usas 100 g Ya hay",
    ]);
    expect(screen.getByText("No sobra nada")).toBeTruthy();
    expect(screen.queryByRole("status")).toBeNull();
    expect(document.querySelector("details").open).toBe(false);

    window.print = vi.fn();
    await usuario.click(screen.getByRole("button", { name: "Imprimir" }));
    expect(window.print).toHaveBeenCalledOnce();
  });

  it("el viernes saca el doble sin tocar las kcal, y se puede quitar", async () => {
    const viernes = { Viernes: { cena: [{ ...carne, uid: "v", grams: 200 }] } };
    const usuario = abrir([carne, arroz], viernes);
    expect(document.querySelector('[data-dia="Viernes"][data-tipo="cena"] .totals').textContent).toBe(
      "400 kcal, 40 g proteínas, 0 g hidratos"
    );
    irASacar();
    const doble = screen.getByRole("button", { name: "Doble de Carne picada en la cena del viernes" });
    expect(doble.getAttribute("aria-pressed")).toBe("true");
    expect(sacar()).toBe("Carne picada: Viernes x2");
    expect(filas()[4]).toEqual(["Viernes", "", "200 g Carne picada"]);
    expect(screen.getByRole("status").textContent).toContain("sobran 100 g");

    await usuario.click(doble);
    expect(doble.getAttribute("aria-pressed")).toBe("false");
    expect(sacar()).toBe("Carne picada: Viernes");
    expect(screen.getByRole("status").textContent).toContain("sobran 50 g");
    expect(leer("foodItems")[0].diaDoble).toBe(false);
    expect(leer("weekMeals")).toEqual(viernes);

    await usuario.click(doble);
    expect(sacar()).toBe("Carne picada: Viernes x2");
  });

  it("solo dobla la cena del viernes, no la comida", () => {
    abrir([carne], {
      ...semana,
      Viernes: { comida: [{ ...carne, uid: "v1", grams: 150 }], cena: [{ ...carne, uid: "v2", grams: 200 }] },
      Sábado: { comida: [{ ...carne, uid: "s", grams: 200 }] },
    });
    irASacar();
    expect(screen.getByText("usas 550 g")).toBeTruthy();
    expect(sacar()).toBe("Carne picada: Lunes, Martes, Viernes x3");
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("si el viernes no hay carne en la cena no sale el x2", () => {
    abrir([carne], { Viernes: { comida: [{ ...carne, uid: "v", grams: 200 }] } });
    irASacar();
    expect(screen.queryByRole("button", { name: /^Doble de/ })).toBeNull();
    expect(screen.getByText("usas 200 g")).toBeTruthy();
  });

  it("los demás ingredientes no salen dobles si no se elige", () => {
    expect(esDoble(arroz)).toBe(false);
    expect(esDoble({ ...arroz, diaDoble: true })).toBe(true);
    expect(esDoble({ name: "Carne picada de ternera" })).toBe(true);
  });

  it("en ajustes se cambia el envase, se recuerda y avisa si sobra", async () => {
    const usuario = abrir();
    irASacar();
    await usuario.click(screen.getByText("Ajustes"));
    const envase = screen.getByLabelText("Envase de Carne picada (g)");
    expect(envase.value).toBe("250");
    await usuario.clear(envase);
    await usuario.type(envase, "300");
    expect(leer("foodItems")[0].envase).toBe(300);
    expect(screen.getByRole("status").textContent).toBe("Carne picada: al final de la semana sobran 100 gAjustar la semana");

    await usuario.clear(envase);
    await usuario.tab();
    expect(envase.value).toBe("250");
  });

  it("en ajustes se añaden y se quitan otros ingredientes", async () => {
    const usuario = abrir();
    irASacar();
    await usuario.click(screen.getByText("Ajustes"));
    await usuario.selectOptions(screen.getByLabelText("Añadir otro ingrediente"), "arroz");
    expect(sacar()).toBe("Carne picada: Lunes, MartesArroz: ningún día");
    expect(leer("ingredientesHoja")).toEqual(["carne", "arroz"]);
    await usuario.click(screen.getByRole("button", { name: "Quitar Arroz del documento" }));
    expect(sacar()).toBe("Carne picada: Lunes, Martes");
  });

  it.each([
    [["Macarrones con carne picada", " CARNE PICADA "], 1],
    [["Arroz", "Carne picada de ternera"], 1],
    [["Arroz", "Pollo"], undefined],
  ])("encuentra la carne picada en %o", (nombres, posicion) => {
    const alimentos = nombres.map((name, id) => ({ id, name }));
    expect(ingredientePorDefecto(alimentos)[0]).toBe(posicion);
  });

  it("junta los alimentos de cada comida y las unidades salen sin gramos", () => {
    const fajitas = { ...arroz, id: "f", name: "Fajitas", porUnidad: true };
    abrir([carne, arroz, fajitas], {
      Lunes: {
        comida: [{ ...carne, uid: "1", grams: 200 }, { ...arroz, uid: "2", grams: 150 }],
        cena: [{ ...fajitas, uid: "3", grams: 100, unidades: 1 }],
      },
      Martes: { cena: [{ ...fajitas, uid: "4", grams: 100, unidades: 2 }] },
    });
    irASacar();
    expect(sacar()).toBe("Carne picada: Lunes");
    expect(filas().slice(0, 2)).toEqual([
      ["Lunes", "200 g Carne picada + 150 g Arroz", "Fajitas"],
      ["Martes", "", "Fajitas (x2)"],
    ]);
  });

  it("se elige qué comidas, días y alimentos salen, y se recuerda", async () => {
    const lunes = {
      comida: [{ ...carne, uid: "1", grams: 200 }, { ...arroz, uid: "2", grams: 150 }],
      batido: [{ ...arroz, uid: "3", grams: 30 }],
    };
    const usuario = abrir([carne, arroz], { Lunes: lunes });
    irASacar();
    const grupo = (name) => within(screen.getByRole("group", { name }));
    const pulsar = (titulo, name) => usuario.click(grupo(titulo).getByRole("button", { name }));

    await pulsar("Comidas", "Cena");
    await pulsar("Comidas", "Batido");
    await pulsar("Días", "Domingo");
    await pulsar("Alimentos", "Arroz");
    expect(filas()).toHaveLength(6);
    expect(filas()[0]).toEqual(["Lunes", "200 g Carne picada", ""]);

    await pulsar("Alimentos", "Arroz");
    expect(filas()[0]).toEqual(["Lunes", "200 g Carne picada + 150 g Arroz", "30 g Arroz"]);
    expect(leer("opcionesHoja")).toMatchObject({ columnas: ["comida", "batido"], ocultos: [] });
    expect(leer("weekMeals").Lunes.comida).toHaveLength(2);
  });

  it("no deja imprimir una semana vacía", () => {
    abrir([carne], {});
    irASacar();
    expect(screen.getByRole("button", { name: "Imprimir" }).disabled).toBe(true);
  });

  it("vuelve a la semana", () => {
    abrir();
    irASacar();
    expect(screen.queryByRole("heading", { name: "Lunes" })).toBeNull();
    const enlace = () => screen.getByRole("link", { name: "Semana" });
    expect(enlace().getAttribute("href")).toBe("#");
    expect(enlace().getAttribute("aria-current")).toBeNull();
    act(() => {
      window.location.hash = "";
      window.dispatchEvent(new Event("hashchange"));
    });
    expect(screen.getByRole("heading", { name: "Lunes" })).toBeTruthy();
    expect(enlace().getAttribute("aria-current")).toBe("page");
  });
});

describe("alimentos por unidad", () => {
  const hamburguesa = { id: "h", name: "Hamburguesa", kcal: 700, protein: 40, carbs: 50, nota: "", porUnidad: true };

  it("cuenta unidades enteras y los demás siguen por 100 g", () => {
    const comidas = [{ ...hamburguesa, unidades: 2, grams: 100 }, { ...carne, grams: 50 }];
    expect(calcularTotales(comidas)).toEqual({ kcal: 1500, protein: 90, carbs: 100 });
  });

  it("se crea, se añade a un día y se cambia la cantidad sin gramos", async () => {
    const usuario = abrir([carne], {});
    await usuario.click(screen.getByRole("button", { name: "Añadir comidas" }));
    await usuario.type(screen.getByLabelText("Nombre"), "Hamburguesa");
    await usuario.click(screen.getByRole("radio", { name: "Por unidad" }));
    await usuario.clear(screen.getByRole("spinbutton", { name: "Kcal" }));
    await usuario.type(screen.getByRole("spinbutton", { name: "Kcal" }), "700");
    await usuario.click(screen.getByRole("button", { name: "Añadir" }));
    await usuario.click(screen.getByRole("button", { name: "Cerrar" }));

    await usuario.click(screen.getByRole("button", { name: "Cena del lunes" }));
    await usuario.click(screen.getByLabelText("Buscar comida para cena del lunes"));
    await usuario.click(screen.getByRole("button", { name: /^Hamburguesa.*por unidad/ }));
    const cantidad = screen.getByLabelText("Unidades de Hamburguesa");
    expect(cantidad.value).toBe("1");
    await usuario.clear(cantidad);
    await usuario.type(cantidad, "1.5");
    expect(leer("weekMeals").Lunes.cena[0].unidades).toBe(1.5);
    expect(screen.getByText(/^1050 kcal, \d+ g proteínas, \d+ g hidratos$/, { selector: ".totals" })).toBeTruthy();
  });

  it("al pasar un alimento a unidades no se convierten sus gramos en unidades", async () => {
    const usuario = abrir();
    await usuario.click(screen.getByRole("button", { name: "Lista de alimentos" }));
    const cambiarA = async (medida) => {
      await usuario.click(screen.getByRole("button", { name: "Editar Carne picada" }));
      await usuario.click(screen.getByRole("radio", { name: medida }));
      await usuario.click(screen.getByRole("button", { name: "Guardar" }));
    };
    await cambiarA("Por unidad");
    expect(calcularTotales(leer("weekMeals").Lunes.comida).kcal).toBe(200);
    await cambiarA("Por 100 g");
    expect(calcularTotales(leer("weekMeals").Lunes.comida).kcal).toBe(400);
  });

  it("entra en la copia de seguridad y una copia dañada se rechaza", () => {
    const copia = (extra) =>
      crearCopia({ usuario: {}, foodItems: [{ ...hamburguesa, ...extra }], weekMeals: {}, semanasGuardadas: [] });
    expect(leerCopia(copia({ envase: 4 })).foodItems[0]).toMatchObject({ porUnidad: true, envase: 4 });
    expect(() => leerCopia(copia({ envase: "cuatro" }))).toThrow("no es una copia");
    expect(() => leerCopia(copia({ diaDoble: "si" }))).toThrow("no es una copia");
  });
});

it("los favoritos salen primero en la lista y se recuerdan", async () => {
  const usuario = abrir();
  await usuario.click(screen.getByRole("button", { name: "Lista de alimentos" }));
  const nombres = () => screen.getAllByRole("button", { name: /^Editar ./ }).map((b) => b.getAttribute("aria-label"));
  expect(nombres()).toEqual(["Editar Arroz", "Editar Carne picada"]);
  await usuario.click(screen.getByRole("button", { name: "Favorito: Carne picada" }));
  expect(nombres()).toEqual(["Editar Carne picada", "Editar Arroz"]);
  expect(leer("foodItems")[0].favorito).toBe(true);
});
