import { useLocalStorage } from "../hooks/useLocalStorage";
import { adaptarUsuario, USUARIO_INICIAL } from "../utils/datosAntiguos";
import { UsuarioContext } from "./useUsuario";

export default function UsuarioProvider({ children }) {
  const [usuario, setUsuario] = useLocalStorage("usuario", USUARIO_INICIAL, adaptarUsuario);

  return (
    <UsuarioContext.Provider value={{ usuario, setUsuario }}>
      {children}
    </UsuarioContext.Provider>
  );
}
