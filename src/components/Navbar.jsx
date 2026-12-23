import { useState, useEffect, useRef } from "react";
import { CalendarDays, ClipboardList, CookingPot, House, Settings, Snowflake, X } from "lucide-react";
import { usePagina } from "../hooks/usePagina";
import UserForm from "./UserForm";
import FoodList from "./FoodList";
import AddFoodForm from "./AddFoodForm";
import SemanasMenu from "./SemanasMenu";

const MENUS = [
  { id: "añadir", texto: "Añadir comidas", Icono: CookingPot, Contenido: AddFoodForm },
  { id: "usuario", texto: "Mis datos", Icono: Settings, Contenido: UserForm },
  { id: "lista", texto: "Lista de alimentos", Icono: ClipboardList, Contenido: FoodList },
  { id: "semanas", texto: "Semanas y copia", Icono: CalendarDays, Contenido: SemanasMenu },
];

export default function Navbar() {
  const [menuAbierto, setMenuAbierto] = useState(null);
  const enSacar = usePagina() === "sacar";
  const navRef = useRef(null);
  const menu = MENUS.find(({ id }) => id === menuAbierto);

  useEffect(() => {
    function cerrarSiEsFuera(event) {
      if (!navRef.current.contains(event.target)) setMenuAbierto(null);
    }

    document.addEventListener("mousedown", cerrarSiEsFuera);
    return () => document.removeEventListener("mousedown", cerrarSiEsFuera);
  }, []);

  return (
    <nav className="navbar" ref={navRef}>
      <div className="navbar-header">
        <a className="marca" href="#" aria-label="KcalWeek, ir a la semana">
          <img src="./logokcalweek-colorv2.png" alt="" />
          <span>KcalWeek</span>
        </a>

        <div className="nav-btn">
          <a
            className="dropdown-toggle"
            href="#"
            aria-label="Semana"
            aria-current={enSacar ? undefined : "page"}
            onClick={() => setMenuAbierto(null)}
          >
            <House size={20} />
            <span>Semana</span>
          </a>
          {MENUS.map((opcion) => (
            <button
              key={opcion.id}
              className="dropdown-toggle"
              aria-label={opcion.texto}
              aria-expanded={menuAbierto === opcion.id}
              onClick={() => setMenuAbierto(menuAbierto === opcion.id ? null : opcion.id)}
            >
              <opcion.Icono size={20} />
              <span>{opcion.texto}</span>
            </button>
          ))}
          <a
            className="dropdown-toggle"
            href="#sacar"
            aria-label="Qué sacar"
            aria-current={enSacar ? "page" : undefined}
            onClick={() => setMenuAbierto(null)}
          >
            <Snowflake size={20} />
            <span>Qué sacar</span>
          </a>
        </div>
      </div>

      {menu && (
        <div className="dropdown-menu">
          <menu.Contenido />
          <button
            className="boton-icono close-btn"
            aria-label="Cerrar"
            onClick={() => setMenuAbierto(null)}
          >
            <X size={20} />
          </button>
        </div>
      )}
    </nav>
  );
}
