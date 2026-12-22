import { expect, it, vi } from "vitest";
import { buscarAlimentos } from "../src/api/openFoodFacts";

function simular(respuesta) {
  const fetch = vi.fn(respuesta);
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

it("convierte los productos y descarta los que no tienen kcal", async () => {
  const fetch = simular(async () => ({
    ok: true,
    json: async () => ({
      hits: [
        {
          code: "1",
          product_name_es: "Yogur",
          brands: ["xx:danone"],
          nutriments: { "energy-kcal_100g": 97.6, proteins_100g: 4.64, carbohydrates_100g: 6.5 },
        },
        { code: "2", product_name: "Sin datos" },
      ],
    }),
  }));

  expect(await buscarAlimentos("yogur: griego")).toEqual([
    { codigo: "1", name: "Yogur", kcal: 98, protein: 4.6, carbs: 6.5, nota: "danone" },
  ]);
  expect(new URL(fetch.mock.calls[0][0]).searchParams.get("q")).not.toContain(":");
});

it("avisa si no hay conexión o el servidor falla", async () => {
  simular(async () => { throw new TypeError("sin red"); });
  await expect(buscarAlimentos("pan")).rejects.toThrow("No se ha podido conectar");

  simular(async () => ({ ok: false }));
  await expect(buscarAlimentos("pan")).rejects.toThrow("no responde");
});
