import { createContext, useContext } from "react";

export const ComidasContext = createContext(null);

export function useComidas() {
  return useContext(ComidasContext);
}
