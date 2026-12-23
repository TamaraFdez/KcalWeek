import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useUsuario } from "../context/useUsuario";
import calcularObjetivos, { GRADOS, gradoElegido, MODOS } from "../utils/calcularObjetivos";
import cambiarUsuario from "../utils/cambiarUsuario";

const esRaton = (e) => e.pointerType === "mouse";

export default function SelectorModo() {
  const { usuario, setUsuario } = useUsuario();
  const [abierto, setAbierto] = useState(null);
  const modosRef = useRef(null);

  useEffect(() => {
    function cerrarSiEsFuera(e) {
      if (!modosRef.current.contains(e.target)) setAbierto(null);
    }

    document.addEventListener("pointerdown", cerrarSiEsFuera);
    return () => document.removeEventListener("pointerdown", cerrarSiEsFuera);
  }, []);

  function elegirModo(modo) {
    setUsuario((prev) => cambiarUsuario(prev, "modo", modo));
  }

  function elegirGrado(modo, grado) {
    setUsuario((prev) => cambiarUsuario(cambiarUsuario(prev, "modo", modo), "grado", grado));
    modosRef.current.querySelector(`[value="${modo}"]`).focus();
    setAbierto(null);
  }

  return (
    <fieldset
      className="modos"
      aria-label="Modo"
      ref={modosRef}
      onKeyDown={(e) => e.key === "Escape" && setAbierto(null)}
      onBlur={(e) => {
        if (e.relatedTarget && !modosRef.current.contains(e.relatedTarget)) setAbierto(null);
      }}
    >
      {Object.entries(MODOS).map(([modo, { titulo, factores }]) => (
        <div
          key={modo}
          className="modo"
          onPointerEnter={(e) => esRaton(e) && setAbierto(modo)}
          onPointerLeave={(e) => esRaton(e) && setAbierto(null)}
        >
          <label>
            <input
              type="radio"
              name="modo"
              value={modo}
              checked={usuario.modo === modo}
              onChange={() => elegirModo(modo)}
              onClick={() => setAbierto(modo)}
            />
            {titulo}
            {factores && <ChevronDown size={14} />}
          </label>

          {factores && abierto === modo && (
            <div className="grados" role="group" aria-label={`Grado de ${titulo.toLowerCase()}`}>
              <div className="grados-lista">
                {calcularObjetivos({ ...usuario, modo }).kcalPorGrado.map(([grado, kcal]) => {
                  const elegido = gradoElegido({ ...usuario, modo }) === grado;

                  return (
                    <button
                      key={grado}
                      className="grado"
                      aria-pressed={elegido}
                      onClick={() => elegirGrado(modo, grado)}
                    >
                      {GRADOS[grado]}
                      {elegido && <Check size={16} />}
                      <small>{kcal} kcal</small>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ))}
    </fieldset>
  );
}
