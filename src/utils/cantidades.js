export function cantidadDe({ porUnidad, unidades = 1, grams }) {
  return porUnidad ? unidades : grams;
}

export function factorDe(item) {
  return item.porUnidad ? cantidadDe(item) : cantidadDe(item) / 100;
}

export function textoCantidad(cantidad, porUnidad) {
  const numero = cantidad.toLocaleString("es-ES");
  if (!porUnidad) return `${numero} g`;
  return `${numero} ${cantidad === 1 ? "unidad" : "unidades"}`;
}

export function textoEnHoja(item) {
  const cantidad = cantidadDe(item);
  if (!item.porUnidad) return `${textoCantidad(cantidad)} ${item.name}`;
  return cantidad === 1 ? item.name : `${item.name} (x${cantidad.toLocaleString("es-ES")})`;
}

export function textoValores({ kcal, protein, carbs, porUnidad }) {
  const valores = `${kcal} kcal, ${protein} g proteínas, ${carbs} g hidratos`;
  return porUnidad ? `${valores} por unidad` : valores;
}
