import { useSyncExternalStore } from "react";

function escuchar(avisar) {
  window.addEventListener("hashchange", avisar);
  return () => window.removeEventListener("hashchange", avisar);
}

export function usePagina() {
  return useSyncExternalStore(escuchar, () => window.location.hash.slice(1));
}
