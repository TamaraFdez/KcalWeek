import { useEffect, useState } from "react";

function leer(clave, inicial, adaptar) {
  try {
    const guardado = JSON.parse(localStorage.getItem(clave));
    return guardado === null ? inicial : adaptar(guardado);
  } catch {
    return inicial;
  }
}

export function useLocalStorage(clave, inicial, adaptar = (valor) => valor) {
  const [valor, setValor] = useState(() => leer(clave, inicial, adaptar));

  useEffect(() => {
    localStorage.setItem(clave, JSON.stringify(valor));
  }, [clave, valor]);

  return [valor, setValor];
}
