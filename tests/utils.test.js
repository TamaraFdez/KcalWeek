import { describe, expect, it } from "vitest";
import calcularObjetivos from "../src/utils/calcularObjetivos";
import calcularTotales from "../src/utils/calcularTotales";
import cambiarUsuario from "../src/utils/cambiarUsuario";
import { crearCopia, leerCopia } from "../src/utils/copiaSeguridad";
import { filtrarComidas, opcionesDeFiltro, SIN_ETIQUETA, sumarEtiqueta } from "../src/utils/etiquetas";
import validarComida from "../src/utils/validarComida";

const usuario = {
  peso: "74", altura: "168", edad: "32", sexo: "hombre", actividad: "1.55",
  proteinas: "200", carbohidratos: "300", modo: "Definicion",
};
const pollo = { id: "pollo", name: "Pollo", kcal: 165, protein: 31, carbs: 0, nota: "" };

describe("calcularObjetivos", () => {
  it.each([["Definicion", 2027], ["Mantenimiento", 2534], ["Volumen", 2914]])(
    "calcula las kcal de %s",
    (modo, kcal) => expect(calcularObjetivos({ ...usuario, modo }).kcal).toBe(kcal)
  );

  it.each([
    ["Mantenimiento", undefined, 2401],
    ["Definicion", "ligero", 2161],
    ["Definicion", "moderado", 1920],
    ["Definicion", "agresivo", 1680],
    ["Definicion", "muyAgresivo", 1440],
    ["Volumen", "ligero", 2641],
    ["Volumen", "moderado", 2761],
    ["Volumen", "agresivo", 2881],
    ["Volumen", "muyAgresivo", 3001],
  ])("%s %s da %i kcal con 67 kg, 167 cm y 34 años", (modo, grado, kcal) => {
    const persona = { ...usuario, peso: "67", altura: "167", edad: "34", modo, grados: { [modo]: grado } };
    expect(calcularObjetivos(persona).kcal).toBe(kcal);
  });

  it.each([[undefined], [null], [{}], [{ Definicion: "raro" }]])("sin un grado válido (%o) usa el moderado", (grados) => {
    expect(calcularObjetivos({ ...usuario, grados }).kcal).toBe(2027);
  });

  it("da menos kcal a una mujer con los mismos datos", () => {
    expect(calcularObjetivos({ ...usuario, sexo: "mujer" }).kcal).toBe(1822);
  });

  it("no da NaN con campos vacíos", () => {
    expect(calcularObjetivos({ ...usuario, peso: "", proteinas: "" })).toMatchObject({
      proteinas: 0,
      proteinasRecomendadas: [0, 0],
    });
  });
});

describe("cambiarUsuario", () => {
  const objetivos = ({ proteinas, carbohidratos }) => [proteinas, carbohidratos];

  it("al cambiar de modo pone los recomendados de ese modo", () => {
    const mantenimiento = cambiarUsuario(usuario, "modo", "Mantenimiento");
    expect(objetivos(mantenimiento)).toEqual(["104", "444"]);
    expect(objetivos(cambiarUsuario(mantenimiento, "modo", "Volumen"))).toEqual(["141", "407"]);
  });

  it("cada modo recuerda su grado y no cambia los macros", () => {
    const deficit = cambiarUsuario(usuario, "grado", "agresivo");
    expect(objetivos(deficit)).toEqual(["200", "300"]);
    const volumen = cambiarUsuario(cambiarUsuario(deficit, "modo", "Volumen"), "grado", "ligero");
    expect(volumen.grados).toEqual({ Definicion: "agresivo", Volumen: "ligero" });
    expect(cambiarUsuario(volumen, "modo", "Definicion").grados.Definicion).toBe("agresivo");
  });

  it("al volver a un modo recupera lo que se puso a mano", () => {
    const volumen = cambiarUsuario(usuario, "modo", "Volumen");
    expect(objetivos(cambiarUsuario(volumen, "modo", "Definicion"))).toEqual(["200", "300"]);
  });

  it("los recomendados siguen al peso y los puestos a mano no", () => {
    const volumen = cambiarUsuario(usuario, "modo", "Volumen");
    expect(objetivos(cambiarUsuario(volumen, "peso", "60"))).toEqual(["114", "330"]);
    expect(objetivos(cambiarUsuario(usuario, "peso", "60"))).toEqual(["200", "300"]);
  });
});

it("calcularTotales suma según los gramos", () => {
  const totales = calcularTotales([{ ...pollo, grams: 200 }, { ...pollo, grams: 50 }]);
  expect(totales).toEqual({ kcal: 412.5, protein: 77.5, carbs: 0 });
});

describe("validarComida", () => {
  it("acepta decimales", () => expect(validarComida({ ...pollo, protein: "2.7" })).toBe(""));
  it.each([[{ name: "  " }], [{ kcal: "-1" }], [{ protein: "" }], [{ carbs: "abc" }]])(
    "rechaza %o",
    (cambio) => expect(validarComida({ ...pollo, ...cambio })).not.toBe("")
  );
});

describe("copia de seguridad", () => {
  const datos = {
    usuario,
    foodItems: [pollo],
    weekMeals: { Lunes: { comida: [{ ...pollo, uid: "u1", grams: 100 }] } },
    semanasGuardadas: [],
  };

  it("se puede leer lo que se guarda", () => {
    expect(leerCopia(crearCopia(datos))).toMatchObject(datos);
  });

  it.each([
    ["texto suelto", "hola"],
    ["otro JSON", "{}"],
    ["null", "null"],
    ["comidas rotas", crearCopia({ ...datos, foodItems: [{ id: 1 }] })],
    ["semana rota", crearCopia({ ...datos, weekMeals: { Lunes: { comida: [null] } } })],
  ])("rechaza %s", (_, texto) => expect(() => leerCopia(texto)).toThrow("no es una copia"));
});

describe("etiquetas", () => {
  const comidas = [
    { name: "Pollo", etiquetas: ["Carne"] },
    { name: "Plátano", etiquetas: ["Fruta", "Postre"] },
    { name: "Arroz" },
  ];
  const nombres = (...filtro) => filtrarComidas(comidas, ...filtro).map(({ name }) => name);

  it("filtra por nombre sin mirar tildes, por etiqueta y por las dos cosas", () => {
    expect(nombres("platano", "")).toEqual(["Plátano"]);
    expect(nombres("", "Carne")).toEqual(["Pollo"]);
    expect(nombres("pollo", "Fruta")).toEqual([]);
    expect(nombres("", SIN_ETIQUETA)).toEqual(["Arroz"]);
  });

  it("solo ofrece las etiquetas que se usan", () => {
    expect(opcionesDeFiltro(comidas)).toEqual(["Carne", "Fruta", "Postre", SIN_ETIQUETA]);
    expect(opcionesDeFiltro([{ name: "Arroz" }])).toEqual([]);
  });

  it("no repite una etiqueta por escribirla distinto", () => {
    expect(sumarEtiqueta(["Carne"], " carne ", [])).toEqual(["Carne"]);
    expect(sumarEtiqueta([], "lacteos", ["Lácteos"])).toEqual(["Lácteos"]);
    expect(sumarEtiqueta(["Carne"], "  ", [])).toEqual(["Carne"]);
  });

  it("se guardan en la copia y se rechaza si están mal", () => {
    const copia = (etiquetas) =>
      crearCopia({ usuario, foodItems: [{ ...pollo, etiquetas }], weekMeals: {}, semanasGuardadas: [] });
    expect(leerCopia(copia(["Carne"])).foodItems[0].etiquetas).toEqual(["Carne"]);
    expect(() => leerCopia(copia("Carne"))).toThrow();
  });
});
