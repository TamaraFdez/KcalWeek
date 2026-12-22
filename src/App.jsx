import { Heart } from "lucide-react";
import "./App.css";
import CalorieInfo from "./components/CalorieInfo";
import WeekGrid from "./components/WeekGrid";
import Navbar from "./components/Navbar";

export default function App() {
  return (
    <>
      <Navbar />

      <main className="App">
        <h1>Planificador de Comidas</h1>
        <CalorieInfo />
        <WeekGrid />
      </main>

      <footer className="footer">
        <p>© 2025 KcalWeek. Todos los derechos reservados.</p>
        <p>
          Desarrollado con <Heart size={14} aria-label="amor" /> por <a href="https://github.com/TamaraFdez">Tamara Fernandez</a>
        </p>
      </footer>
    </>
  );
}
