import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "../src/App";
import ComidasProvider from "../src/context/ComidasProvider";
import UsuarioProvider from "../src/context/UsuarioProvider";
import { crearCopia, leerCopia } from "../src/utils/copiaSeguridad";
import {
  adaptarLista,
  adaptarSemana,
  adaptarUsuario,
  guardarRespaldo,
} from "../src/utils/datosAntiguos";

const pollo = { id: "pollo", name: "Pollo", kcal: 165, protein: 31, carbs: 0 };
const guardar = (clave, valor) => localStorage.setItem(clave, JSON.stringify(valor));
const leer = (clave) => JSON.parse(localStorage.getItem(clave));

function abrir() {
  render(
    <UsuarioProvider>
      <ComidasProvider>
        <App />
      </ComidasProvider>
    </UsuarioProvider>
  );
}

describe("versión publicada", () => {
  const semana = {
    Lunes: { comida: [{ ...pollo, nota: "", uid: "u1", grams: 200 }], cena: [], batido: [] },
    Miércoles: { batido: [{ ...pollo, nota: "", uid: "u2", grams: 50 }] },
  };

  it("se abre sin cambiar nada de lo que había", () => {
    const lista = [{ ...pollo, nota: "Ideal para la cena" }];
    guardar("foodItems", lista);
    guardar("weekMeals", semana);
    guardar("usuario", { peso: "60", altura: "160", edad: "30", sexo: "mujer", actividad: "1.2", proteinas: "100", carbohidratos: "150", modo: "Volumen" });
    localStorage.setItem("Lunes-comida-mostrar", "true");
    abrir();

    expect(leer("foodItems")).toEqual(lista);
    expect(leer("weekMeals")).toEqual(semana);
    expect(leer("usuario")).toMatchObject({ peso: "60", sexo: "mujer", modo: "Volumen" });
    expect(screen.getByLabelText("Gramos de Pollo").value).toBe("200");
    expect(screen.getByRole("button", { name: "Batido del miércoles" })).toBeTruthy();
  });

  it("deja ver una comida que ya no está en la lista", () => {
    guardar("foodItems", []);
    guardar("weekMeals", semana);
    localStorage.setItem("Lunes-comida-mostrar", "true");
    abrir();
    expect(screen.getByLabelText("Gramos de Pollo")).toBeTruthy();
  });

  it("separa las comidas con el mismo id sin perder ninguna", () => {
    const lista = adaptarLista([pollo, { ...pollo, kcal: 200 }]);
    expect(lista.map(({ id, kcal }) => [id, kcal])).toEqual([["pollo", 165], ["pollo-2", 200]]);
  });
});

describe("versiones anteriores", () => {
  it("completa el usuario al que le faltan datos", () => {
    expect(adaptarUsuario({ peso: "60" })).toMatchObject({ peso: "60", proteinas: "200", modo: "Definicion" });
    expect(adaptarUsuario({ modo: "definicion" }).modo).toBe("Definicion");
  });

  it("recupera los días que eran una lista y no tenían tilde", () => {
    const semana = adaptarSemana({ Miercoles: [{ ...pollo, uid: "u1", grams: 100 }], Lunes: [] });
    expect(semana.Miércoles.comida[0]).toMatchObject({ uid: "u1", grams: 100, nota: "" });
  });

  it("no mezcla restos antiguos con una semana actual", () => {
    const item = { ...pollo, uid: "u1", grams: 100 };
    const semana = adaptarSemana({ Miercoles: [item], Lunes: { comida: [item] } });
    expect(Object.keys(semana)).toEqual(["Lunes"]);
  });

  it("lo adaptado se puede exportar e importar", () => {
    const copia = crearCopia({
      usuario: adaptarUsuario({}),
      foodItems: adaptarLista([{ id: "", name: "", kcal: null, protein: "3" }]),
      weekMeals: adaptarSemana({ Lunes: { comida: [{ ...pollo, grams: null }] } }),
      semanasGuardadas: [],
    });
    expect(() => leerCopia(copia)).not.toThrow();
  });
});

describe("respaldo", () => {
  it("guarda una sola vez lo que había, tal cual", () => {
    localStorage.setItem("weekMeals", "{roto");
    guardarRespaldo();
    localStorage.setItem("weekMeals", "{}");
    guardarRespaldo();
    expect(leer("respaldo").weekMeals).toBe("{roto");
  });

  it("no se crea si es la primera vez que entras", () => {
    guardarRespaldo();
    expect(localStorage.getItem("respaldo")).toBeNull();
  });

  it("la app se abre aunque los datos estén rotos", () => {
    localStorage.setItem("weekMeals", "{roto");
    localStorage.setItem("usuario", "null");
    abrir();
    expect(screen.getByRole("heading", { name: "Planificador de Comidas" })).toBeTruthy();
  });
});
