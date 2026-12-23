export const SIN_ETIQUETA = "Sin etiqueta";

const normalizar = (texto) =>
  texto
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export function etiquetasEnUso(comidas) {
  const todas = new Set(comidas.flatMap(({ etiquetas = [] }) => etiquetas));
  return [...todas].sort((a, b) => a.localeCompare(b, "es"));
}

export function sumarEtiqueta(etiquetas, nueva, conocidas) {
  if (!nueva.trim()) return etiquetas;
  const igual = (otra) => normalizar(otra) === normalizar(nueva);
  if (etiquetas.some(igual)) return etiquetas;
  return [...etiquetas, conocidas.find(igual) ?? nueva.trim()];
}

export function opcionesDeFiltro(comidas) {
  const enUso = etiquetasEnUso(comidas);
  const quedanSinEtiqueta = comidas.some(({ etiquetas = [] }) => etiquetas.length === 0);
  return enUso.length > 0 && quedanSinEtiqueta ? [...enUso, SIN_ETIQUETA] : enUso;
}

export function filtrarComidas(comidas, texto, etiqueta) {
  return comidas.filter(({ name, etiquetas = [] }) => {
    const coincide = normalizar(name).includes(normalizar(texto));
    if (!etiqueta) return coincide;
    if (etiqueta === SIN_ETIQUETA) return coincide && etiquetas.length === 0;
    return coincide && etiquetas.includes(etiqueta);
  });
}

export function favoritosPrimero(comidas) {
  return [...comidas].sort((a, b) => Boolean(b.favorito) - Boolean(a.favorito));
}

export function ordenarPorNombre(comidas) {
  return [...comidas].sort((a, b) => a.name.localeCompare(b.name, "es", { numeric: true }));
}
