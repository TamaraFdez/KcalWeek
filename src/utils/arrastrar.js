const DISTANCIA_MINIMA = 6;
const ZONA_BORDE = 80;
const PIXELES_POR_SEGUNDO = 800;
const PAUSA_MAXIMA = 50;
const CONTROLES = "button, input, select, label, a";

function crearEtiqueta(texto) {
  const etiqueta = document.createElement("div");
  etiqueta.className = "arrastre-etiqueta";
  etiqueta.textContent = texto;
  document.body.append(etiqueta);
  return etiqueta;
}

function evitarClic() {
  const parar = (e) => e.stopPropagation();
  window.addEventListener("click", parar, { capture: true, once: true });
  setTimeout(() => window.removeEventListener("click", parar, { capture: true }), 0);
}

export default function arrastrar(inicio, texto, alSoltar) {
  const esRaton = inicio.pointerType === "mouse" && inicio.button === 0;
  if (!esRaton || inicio.target.closest(CONTROLES)) return;

  const escuchas = new AbortController();
  const opciones = { signal: escuchas.signal };
  const alturaNavbar = document.querySelector(".navbar")?.offsetHeight ?? 0;
  let x = inicio.clientX;
  let y = inicio.clientY;
  let etiqueta = null;
  let destino = null;
  let fotograma = 0;
  let anterior = null;

  function marcarDestino() {
    const nuevo = document.elementFromPoint(x, y)?.closest("[data-tipo]") ?? null;
    if (nuevo === destino) return;
    destino?.classList.remove("destino-arrastre");
    nuevo?.classList.add("destino-arrastre");
    destino = nuevo;
  }

  function desplazarEnBordes(ahora) {
    const pausa = Math.min(ahora - (anterior ?? ahora), PAUSA_MAXIMA);
    const distancia = (PIXELES_POR_SEGUNDO * pausa) / 1000;
    if (y < alturaNavbar + ZONA_BORDE) window.scrollBy(0, -distancia);
    else if (y > window.innerHeight - ZONA_BORDE) window.scrollBy(0, distancia);
    anterior = ahora;
    fotograma = requestAnimationFrame(desplazarEnBordes);
  }

  function empezar() {
    etiqueta = crearEtiqueta(texto);
    document.body.classList.add("arrastrando");
    window.getSelection()?.removeAllRanges();
    fotograma = requestAnimationFrame(desplazarEnBordes);
  }

  function terminar() {
    escuchas.abort();
    cancelAnimationFrame(fotograma);
    destino?.classList.remove("destino-arrastre");
    document.body.classList.remove("arrastrando");
    etiqueta?.remove();
  }

  function mover(e) {
    if (e.buttons === 0) return terminar();
    x = e.clientX;
    y = e.clientY;

    const distancia = Math.hypot(x - inicio.clientX, y - inicio.clientY);
    if (!etiqueta && distancia < DISTANCIA_MINIMA) return;
    if (!etiqueta) empezar();

    etiqueta.style.translate = `${x}px ${y}px`;
    marcarDestino();
  }

  function soltar() {
    const { dia, tipo } = destino?.dataset ?? {};
    const arrastraba = etiqueta !== null;
    terminar();
    if (arrastraba) evitarClic();
    if (arrastraba && dia) alSoltar(dia, tipo);
  }

  window.addEventListener("pointermove", mover, opciones);
  window.addEventListener("pointerup", soltar, opciones);
  window.addEventListener("pointercancel", terminar, opciones);
  window.addEventListener("blur", terminar, opciones);
  window.addEventListener("scroll", () => etiqueta && marcarDestino(), opciones);
  window.addEventListener("keydown", (e) => e.key === "Escape" && terminar(), opciones);
}
