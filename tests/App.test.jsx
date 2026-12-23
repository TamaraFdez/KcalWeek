import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "../src/App";
import ComidasProvider from "../src/context/ComidasProvider";
import UsuarioProvider from "../src/context/UsuarioProvider";

const pollo = { id: "pollo", name: "Pollo", kcal: 165, protein: 31, carbs: 0, nota: "" };

function abrir() {
  localStorage.setItem("Lunes-comida-mostrar", "true");
  localStorage.setItem(
    "weekMeals",
    JSON.stringify({ Lunes: { comida: [{ ...pollo, uid: "u1", grams: 200 }] } })
  );
  render(
    <UsuarioProvider>
      <ComidasProvider>
        <App />
      </ComidasProvider>
    </UsuarioProvider>
  );
  return userEvent.setup();
}

const semana = () => JSON.parse(localStorage.getItem("weekMeals"));

it("no añade una comida sin nombre", async () => {
  const usuario = abrir();
  await usuario.click(screen.getByRole("button", { name: "Añadir comidas" }));
  await usuario.click(screen.getByRole("button", { name: "Añadir" }));
  expect(screen.getByRole("alert").textContent).toContain("nombre");
  expect(JSON.parse(localStorage.getItem("foodItems"))).toHaveLength(2);
});

it("pide confirmación antes de borrar un alimento", async () => {
  const confirmar = vi.spyOn(window, "confirm").mockReturnValue(false);
  const usuario = abrir();
  await usuario.click(screen.getByRole("button", { name: "Lista de alimentos" }));
  await usuario.click(screen.getByRole("button", { name: "Borrar Pollo" }));
  expect(semana().Lunes.comida).toHaveLength(1);

  confirmar.mockReturnValue(true);
  await usuario.click(screen.getByRole("button", { name: "Borrar Pollo" }));
  expect(semana().Lunes.comida).toHaveLength(0);
});

it("mueve una comida desde el desplegable", async () => {
  const usuario = abrir();
  await usuario.selectOptions(screen.getByLabelText("Mover Pollo a otro sitio"), "Martes|cena");
  expect(semana().Martes.cena[0].uid).toBe("u1");
  expect(semana().Lunes.comida).toHaveLength(0);
});

it("enseña el progreso de la semana y lo que queda del día", () => {
  abrir();
  const barra = screen.getByRole("progressbar", { name: "Proteínas" });
  expect(barra.getAttribute("aria-valuenow")).toBe("4");
  expect(screen.getByText("330 kcal de 14.189 kcal esta semana")).toBeTruthy();

  const lunes = screen.getByRole("heading", { name: "Lunes" }).closest(".day-column");
  expect(within(lunes).getByText("Te quedan 1697 kcal")).toBeTruthy();
});

it("guarda y restaura una semana con su modo", async () => {
  vi.spyOn(window, "confirm").mockReturnValue(true);
  const usuario = abrir();
  await usuario.click(screen.getByRole("button", { name: "Semanas y copia" }));
  await usuario.type(screen.getByLabelText("Guardar la semana actual"), "Déficit 1");
  await usuario.click(screen.getByRole("button", { name: "Guardar" }));
  await usuario.click(screen.getByRole("button", { name: "Vaciar la semana actual" }));
  expect(semana()).toEqual({});

  await usuario.click(screen.getByRole("button", { name: "Mis datos" }));
  await usuario.click(screen.getByRole("radio", { name: "Superávit" }));
  await usuario.click(screen.getByRole("button", { name: "Semanas y copia" }));
  await usuario.click(screen.getByRole("button", { name: "Restaurar" }));
  expect(semana().Lunes.comida).toHaveLength(1);
  expect(JSON.parse(localStorage.getItem("usuario")).modo).toBe("Definicion");
});

it("elige el grado del déficit y lo recuerda al restaurar una semana", async () => {
  vi.spyOn(window, "confirm").mockReturnValue(true);
  const usuario = abrir();
  const abrirMenu = (name) => usuario.click(screen.getByRole("button", { name }));
  const modo = (name) => screen.getByRole("radio", { name });
  const grados = () => screen.queryByRole("group", { name: /^Grado de/ });
  const elegir = async (nombreModo, nombreGrado) => {
    await usuario.hover(modo(nombreModo));
    fireEvent.click(within(grados()).getByRole("button", { name: nombreGrado }));
    expect(grados()).toBeNull();
  };
  await abrirMenu("Mis datos");
  expect(grados()).toBeNull();
  await usuario.hover(modo("Déficit"));
  expect(within(grados()).getByRole("button", { pressed: true }).textContent).toContain("Moderado");
  await usuario.unhover(modo("Déficit"));
  expect(grados()).toBeNull();
  await elegir("Déficit", /^Agresivo/);
  expect(screen.getByText("Objetivo diario: 1774 kcal")).toBeTruthy();

  await abrirMenu("Semanas y copia");
  await usuario.type(screen.getByLabelText("Guardar la semana actual"), "Fuerte");
  await abrirMenu("Guardar");
  expect(screen.getByText(/^Déficit agresivo,/)).toBeTruthy();

  await abrirMenu("Mis datos");
  await elegir("Déficit", /^Ligero/);
  await elegir("Superávit", /^Muy agresivo/);
  expect(modo("Superávit").checked).toBe(true);
  await usuario.click(modo("Mantenimiento"));
  expect(grados()).toBeNull();
  await abrirMenu("Semanas y copia");
  await abrirMenu("Restaurar");
  expect(screen.getByText("Objetivo diario: 1774 kcal")).toBeTruthy();
});

it("sin ratón, los grados se abren al tocar y se cierran con Escape o tocando fuera", async () => {
  const usuario = abrir();
  await usuario.click(screen.getByRole("button", { name: "Mis datos" }));
  const deficit = screen.getByRole("radio", { name: "Déficit" });
  const grados = () => screen.queryByRole("group", { name: "Grado de déficit" });
  const tocar = (target) => usuario.pointer({ keys: "[TouchA]", target });

  await tocar(deficit);
  expect(grados()).toBeTruthy();
  await usuario.keyboard("{Escape}");
  expect(grados()).toBeNull();
  await tocar(deficit);
  await tocar(screen.getByLabelText("Edad"));
  expect(grados()).toBeNull();
});

it("pregunta antes de quitar un momento con comidas", async () => {
  const confirmar = vi.spyOn(window, "confirm").mockReturnValue(false);
  const usuario = abrir();
  const semanaEntera = within(screen.getByRole("group", { name: "Comidas de toda la semana" }));

  await usuario.click(semanaEntera.getByRole("button", { name: "Cena" }));
  expect(confirmar).not.toHaveBeenCalled();
  expect(screen.queryByRole("button", { name: "Cena del lunes" })).toBeNull();

  await usuario.click(semanaEntera.getByRole("button", { name: "Comida" }));
  expect(confirmar).toHaveBeenCalledOnce();
  expect(semana().Lunes.comida).toHaveLength(1);
});

it("quita el desayuno solo de un día y enseña sus barras", async () => {
  const usuario = abrir();
  await usuario.click(screen.getByRole("button", { name: "Elegir comidas del lunes" }));
  const lunes = within(screen.getByRole("group", { name: "Comidas del lunes" }));
  await usuario.click(lunes.getByRole("button", { name: "Desayuno" }));

  expect(screen.queryByRole("button", { name: "Desayuno del lunes" })).toBeNull();
  expect(screen.getByRole("button", { name: "Desayuno del martes" })).toBeTruthy();
  expect(
    screen.getByRole("progressbar", { name: "Proteínas del lunes" }).getAttribute("aria-valuenow")
  ).toBe("31");
});

it("crea una comida personalizada para toda la semana y no deja repetirla", async () => {
  const usuario = abrir();
  const semanaEntera = within(screen.getByRole("group", { name: "Comidas de toda la semana" }));
  const crear = async (nombre) => {
    await usuario.click(semanaEntera.getByRole("button", { name: "Personalizada" }));
    await usuario.type(semanaEntera.getByRole("textbox"), nombre);
    await usuario.click(semanaEntera.getByRole("button", { name: "Crear" }));
  };

  await crear("Recena");
  expect(screen.getByRole("button", { name: "Recena del domingo" })).toBeTruthy();
  await crear("recena");
  expect(screen.getByRole("alert").textContent).toContain("Ya tienes una");
});

it("al cambiar de modo cambian proteínas e hidratos en el formulario y en los días", async () => {
  const usuario = abrir();
  await usuario.click(screen.getByRole("button", { name: "Mis datos" }));
  await usuario.click(screen.getByRole("radio", { name: "Superávit" }));

  expect(screen.getByLabelText("Proteínas al día (g)").value).toBe("141");
  expect(screen.getByLabelText("Hidratos al día (g)").value).toBe("407");
  expect(screen.getAllByText(/\/ 141 g/)).toHaveLength(7);
  expect(screen.getAllByText(/\/ 407 g/)).toHaveLength(7);
});

it("etiqueta un alimento nuevo y lo filtra al añadirlo a un día", async () => {
  const usuario = abrir();
  await usuario.click(screen.getByRole("button", { name: "Añadir comidas" }));
  await usuario.type(screen.getByLabelText("Nombre"), "Merluza");
  await usuario.type(screen.getByLabelText("Etiqueta nueva"), "Pescado");
  await usuario.click(screen.getByRole("button", { name: "Crear etiqueta" }));
  await usuario.type(screen.getByLabelText("Etiqueta nueva"), "Congelado{Enter}");
  await usuario.type(screen.getByLabelText("Etiqueta nueva"), "Rápido");
  await usuario.click(screen.getByRole("button", { name: "Añadir" }));
  expect(JSON.parse(localStorage.getItem("foodItems")).at(-1).etiquetas).toEqual([
    "Pescado",
    "Congelado",
    "Rápido",
  ]);

  await usuario.click(screen.getByRole("button", { name: "Cerrar" }));
  await usuario.click(screen.getByRole("button", { name: "Cena del martes" }));
  await usuario.click(screen.getByLabelText("Buscar comida para cena del martes"));
  const filtro = within(screen.getByRole("group", { name: "Filtrar por etiqueta" }));
  expect(screen.getByRole("button", { name: /^Arroz/ })).toBeTruthy();
  await usuario.click(filtro.getByRole("button", { name: "Pescado" }));
  expect(screen.queryByRole("button", { name: /^Arroz/ })).toBeNull();
  expect(screen.getByRole("button", { name: /^Merluza/ })).toBeTruthy();
});

it("pone etiquetas a un alimento que no tenía y lo encuentra en la lista", async () => {
  const usuario = abrir();
  await usuario.click(screen.getByRole("button", { name: "Lista de alimentos" }));
  expect(screen.queryByRole("group", { name: "Filtrar por etiqueta" })).toBeNull();

  await usuario.click(screen.getByRole("button", { name: "Editar Arroz" }));
  await usuario.type(screen.getByLabelText("Etiqueta nueva"), "Cereales");
  await usuario.click(screen.getByRole("button", { name: "Guardar" }));
  const filtro = within(screen.getByRole("group", { name: "Filtrar por etiqueta" }));
  await usuario.click(filtro.getByRole("button", { name: "Cereales" }));
  expect(screen.getByRole("button", { name: "Editar Arroz" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Editar Pollo" })).toBeNull();

  vi.spyOn(window, "confirm").mockReturnValue(true);
  await usuario.click(screen.getByRole("button", { name: /^Borrar la etiqueta/ }));
  expect(screen.queryByRole("group", { name: "Filtrar por etiqueta" })).toBeNull();
  expect(screen.getByRole("button", { name: "Editar Pollo" })).toBeTruthy();
});

it("borra una comida de base desde Editar", async () => {
  const usuario = abrir();
  expect(screen.queryByRole("button", { name: "Borrar Cena para siempre" })).toBeNull();
  await usuario.click(screen.getByRole("button", { name: "Editar" }));
  await usuario.click(screen.getByRole("button", { name: "Borrar Cena para siempre" }));
  await usuario.click(screen.getByRole("button", { name: "Hecho" }));
  expect(screen.queryByRole("button", { name: "Cena" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Cena del lunes" })).toBeNull();
});

it("añade alimentos con un clic y deja la lista abierta para seguir", async () => {
  const usuario = abrir();
  await usuario.click(screen.getByRole("button", { name: "Cena del martes" }));
  const buscador = screen.getByLabelText("Buscar comida para cena del martes");
  await usuario.type(buscador, "arr");
  await usuario.click(screen.getByRole("button", { name: /^Arroz/ }));
  expect(buscador.value).toBe("");
  await usuario.click(screen.getByRole("button", { name: /^Pollo/ }));

  expect(semana().Martes.cena.map(({ id }) => id)).toEqual(["arroz", "pollo"]);
  expect(screen.queryByRole("button", { name: /^Arroz/ })).toBeNull();
});

it("borra todos los datos solo si lo confirmas", async () => {
  const confirmar = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
  vi.spyOn(console, "error").mockImplementation(() => {});
  const usuario = abrir();
  await usuario.click(screen.getByRole("button", { name: "Semanas y copia" }));
  const borrar = screen.getByRole("button", { name: "Borrar todos mis datos" });

  await usuario.click(borrar);
  expect(localStorage.length).toBeGreaterThan(0);
  await usuario.click(borrar);
  expect(confirmar).toHaveBeenCalledTimes(2);
  expect(localStorage).toHaveLength(0);
});

describe("mover e intercambiar", () => {
  const ids = (dia, tipo) => (semana()[dia]?.[tipo] ?? []).map(({ id }) => id);

  function arrastrar(origen, destino, antesDeSoltar = () => {}) {
    document.elementFromPoint = () => destino;
    const raton = { pointerType: "mouse", button: 0, buttons: 1 };
    fireEvent.pointerDown(origen, { ...raton, clientX: 0, clientY: 300 });
    fireEvent.pointerMove(window, { ...raton, clientX: 50, clientY: 300 });
    antesDeSoltar();
    fireEvent.pointerUp(window, { ...raton, buttons: 0 });
  }

  const titulo = (nombre) => screen.getByRole("button", { name: nombre }).parentElement;

  it("el botón intercambia las dos comidas, igual que arrastrar el título", async () => {
    const usuario = abrir();
    const antes = ids("Lunes", "comida");
    await usuario.click(screen.getByRole("button", { name: "Cena del martes" }));
    await usuario.click(screen.getByLabelText("Buscar comida para cena del martes"));
    await usuario.click(screen.getByRole("button", { name: /^Arroz/ }));

    await usuario.selectOptions(
      screen.getByLabelText("Intercambiar comida del lunes con otra"),
      "Martes: Cena"
    );
    expect(ids("Lunes", "comida")).toEqual(["arroz"]);
    expect(ids("Martes", "cena")).toEqual(antes);

    arrastrar(within(titulo("Cena del martes")).getByRole("heading"), titulo("Comida del lunes"));
    expect(ids("Lunes", "comida")).toEqual(antes);
    expect(ids("Martes", "cena")).toEqual(["arroz"]);
  });

  it("arrastrar un alimento lo mueve, aunque la página se desplace a mitad", () => {
    abrir();
    const alimento = screen.getByText("Pollo").closest(".meal-item");
    arrastrar(alimento, titulo("Cena del lunes"), () => {
      document.elementFromPoint = () => titulo("Batido del jueves");
      fireEvent.scroll(window);
    });
    expect(ids("Lunes", "comida")).toEqual([]);
    expect(ids("Lunes", "cena")).toEqual([]);
    expect(ids("Jueves", "batido")).toEqual(["pollo"]);
  });

  it("Escape cancela el arrastre", () => {
    abrir();
    const alimento = screen.getByText("Pollo").closest(".meal-item");
    arrastrar(alimento, titulo("Cena del lunes"), () => fireEvent.keyDown(window, { key: "Escape" }));
    expect(ids("Lunes", "comida")).toEqual(["pollo"]);
    expect(document.querySelector(".arrastre-etiqueta")).toBeNull();
  });

  it("copia una comida a otro día sin quitarla del suyo", async () => {
    const usuario = abrir();
    const copiar = () => screen.getByLabelText("Copiar comida del lunes a otra");
    await usuario.selectOptions(copiar(), "Jueves|cena");
    expect(ids("Lunes", "comida")).toEqual(["pollo"]);
    expect(ids("Jueves", "cena")).toEqual(["pollo"]);
    expect(semana().Jueves.cena[0].grams).toBe(200);
    expect(semana().Jueves.cena[0].uid).not.toBe(semana().Lunes.comida[0].uid);
  });

  it("al copiar encima de otra comida pregunta antes", async () => {
    const usuario = abrir();
    const copiar = () => screen.getByLabelText("Copiar comida del lunes a otra");
    await usuario.selectOptions(copiar(), "Jueves|cena");
    const antes = semana().Jueves.cena[0].uid;

    const confirmar = vi.spyOn(window, "confirm").mockReturnValue(false);
    await usuario.selectOptions(copiar(), "Jueves|cena");
    expect(confirmar).toHaveBeenCalledWith("Cena del jueves ya tiene comidas. ¿Las cambio por estas?");
    expect(semana().Jueves.cena[0].uid).toBe(antes);

    confirmar.mockReturnValue(true);
    await usuario.selectOptions(copiar(), "Jueves|cena");
    expect(ids("Jueves", "cena")).toEqual(["pollo"]);
    expect(semana().Jueves.cena[0].uid).not.toBe(antes);
  });

  it("no ofrece intercambiar una comida vacía", () => {
    abrir();
    expect(screen.queryByLabelText("Intercambiar cena del lunes con otra")).toBeNull();
    expect(screen.queryByLabelText("Copiar cena del lunes a otra")).toBeNull();
  });
});

it("etiqueta un alimento de la lista sin entrar a editarlo", async () => {
  const usuario = abrir();
  await usuario.click(screen.getByRole("button", { name: "Lista de alimentos" }));
  await usuario.click(screen.getByRole("button", { name: "Etiquetar Arroz" }));
  await usuario.type(screen.getByLabelText("Etiqueta nueva"), "Cereales");
  await usuario.click(screen.getByRole("button", { name: "Guardar" }));

  await usuario.click(screen.getByRole("button", { name: "Etiquetar Pollo" }));
  await usuario.click(within(screen.getByRole("group", { name: /^Etiquetas/ })).getByRole("button", { name: "Cereales" }));
  await usuario.click(screen.getByRole("button", { name: "Guardar" }));

  const lista = JSON.parse(localStorage.getItem("foodItems"));
  expect(lista.map(({ etiquetas }) => etiquetas)).toEqual([["Cereales"], ["Cereales"]]);
  expect(lista.map(({ kcal }) => kcal)).toEqual([165, 130]);
});

it("un alimento de Open Food Facts se puede etiquetar antes de añadirlo", async () => {
  const producto = {
    code: "1",
    product_name: "Yogur griego",
    nutriments: { "energy-kcal_100g": 97, proteins_100g: 9, carbohydrates_100g: 4 },
  };
  vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: true, json: async () => ({ hits: [producto] }) });
  const usuario = abrir();
  await usuario.click(screen.getByRole("button", { name: "Añadir comidas" }));
  await usuario.type(screen.getByLabelText("Buscar un alimento (opcional)"), "yogur");
  await usuario.click(screen.getByRole("button", { name: "Buscar" }));
  await usuario.click(await screen.findByRole("button", { name: /^Yogur griego/ }));
  expect(screen.getByRole("status").textContent).toContain("Ponle etiquetas");

  await usuario.type(screen.getByLabelText("Etiqueta nueva"), "Desayuno");
  await usuario.click(screen.getByRole("button", { name: "Añadir" }));
  expect(JSON.parse(localStorage.getItem("foodItems")).at(-1)).toMatchObject({
    name: "Yogur griego",
    kcal: 97,
    etiquetas: ["Desayuno"],
  });
});

it("la lista y las sugerencias salen por orden alfabético sin cambiar lo guardado", async () => {
  const nombres = ["Zanahoria", "arroz", "Ñoquis", "Nata", "Árbol de col"];
  const ordenados = ["Árbol de col", "arroz", "Nata", "Ñoquis", "Zanahoria"];
  const lista = nombres.map((name, i) => ({ id: `n${i}`, name, kcal: 1, protein: 1, carbs: 1, nota: "" }));
  localStorage.setItem("foodItems", JSON.stringify(lista));
  const usuario = abrir();

  await usuario.click(screen.getByRole("button", { name: "Lista de alimentos" }));
  const editar = screen.getAllByRole("button", { name: /^Editar ./ });
  expect(editar.map((boton) => boton.getAttribute("aria-label").replace("Editar ", ""))).toEqual(ordenados);
  expect(JSON.parse(localStorage.getItem("foodItems")).map(({ name }) => name)).toEqual(nombres);

  await usuario.click(screen.getByRole("button", { name: "Cerrar" }));
  await usuario.click(screen.getByRole("button", { name: "Cena del martes" }));
  await usuario.click(screen.getByLabelText("Buscar comida para cena del martes"));
  const sugerencias = screen.getAllByRole("button", { name: /1 kcal, 1 g/ });
  expect(sugerencias.map((boton) => boton.firstChild.textContent)).toEqual(ordenados);
});

it.each([
  ["Proteínas", { protein: 100, carbs: 0 }],
  ["Carbohidratos", { protein: 0, carbs: 100 }],
])("avisa si te pasas de %s en la semana y en el día", (nombre, macros) => {
  const pintar = (grams) => {
    const comida = { ...pollo, ...macros, kcal: 0, uid: "u1", grams };
    localStorage.setItem("weekMeals", JSON.stringify({ Lunes: { comida: [comida] } }));
    return render(
      <UsuarioProvider>
        <ComidasProvider>
          <App />
        </ComidasProvider>
      </UsuarioProvider>
    );
  };
  const nombreDia = nombre === "Carbohidratos" ? "Hidratos" : nombre;
  const avisa = (barra) =>
    screen.getByRole("progressbar", { name: barra }).firstChild.classList.contains("pasado");

  const { unmount } = pintar(50);
  expect([avisa(nombre), avisa(`${nombreDia} del lunes`)]).toEqual([false, false]);
  expect(screen.queryByText(/^Te pasas/)).toBeNull();
  unmount();

  pintar(5000);
  expect([avisa(nombre), avisa(`${nombreDia} del lunes`)]).toEqual([true, true]);
  expect(screen.getAllByText(/^Te pasas \d+ g$/)).toHaveLength(1);
});
