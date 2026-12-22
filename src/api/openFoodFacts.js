const URL_BUSQUEDA = "https://search.openfoodfacts.org/search";
const TIEMPO_MAXIMO = 8000;

const redondear = (valor) => Math.round((valor ?? 0) * 10) / 10;

function convertirProducto(producto) {
  const nutrientes = producto.nutriments ?? {};
  const marca = producto.brands?.[0]?.replace(/^\w+:/, "") ?? "";

  return {
    codigo: producto.code,
    name: producto.product_name_es || producto.product_name || "",
    kcal: nutrientes["energy-kcal_100g"],
    protein: redondear(nutrientes.proteins_100g),
    carbs: redondear(nutrientes.carbohydrates_100g),
    nota: marca,
  };
}

export async function buscarAlimentos(texto) {
  const parametros = new URLSearchParams({
    q: texto.replace(/[^\p{L}\p{N}\s]/gu, " ").trim(),
    langs: "es",
    page_size: "15",
    fields: "code,product_name,product_name_es,brands,nutriments",
  });

  let res;
  try {
    res = await fetch(`${URL_BUSQUEDA}?${parametros}`, {
      signal: AbortSignal.timeout(TIEMPO_MAXIMO),
    });
  } catch (error) {
    throw new Error("No se ha podido conectar con Open Food Facts.", { cause: error });
  }

  if (!res.ok) throw new Error("Open Food Facts no responde. Prueba en un rato.");

  const { hits = [] } = await res.json();
  return hits
    .map(convertirProducto)
    .filter(({ name, kcal }) => name && Number.isFinite(kcal))
    .map((producto) => ({ ...producto, kcal: Math.round(producto.kcal) }));
}
