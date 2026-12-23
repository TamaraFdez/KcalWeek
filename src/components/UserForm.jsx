import { useUsuario } from "../context/useUsuario";
import calcularObjetivos, { gradoElegido, nombreModo } from "../utils/calcularObjetivos";
import cambiarUsuario from "../utils/cambiarUsuario";
import SelectorModo from "./SelectorModo";

const ACTIVIDADES = {
  1.2: "Sedentario",
  1.375: "Ligero",
  1.55: "Moderado",
  1.725: "Intenso",
  1.9: "Muy intenso",
};

export default function UserForm() {
  const { usuario, setUsuario } = useUsuario();
  const { kcal, kcalMantenimiento } = calcularObjetivos(usuario);

  function cambiar(e) {
    const { name, value } = e.target;
    setUsuario((prev) => cambiarUsuario(prev, name, value));
  }

  const numero = (nombre, texto) => (
    <label>
      {texto}
      <input type="number" min="0" name={nombre} value={usuario[nombre]} onChange={cambiar} />
    </label>
  );

  return (
    <div className="panel">
      <h2>Mis datos</h2>

      <SelectorModo />
      <small>
        {nombreModo(usuario.modo, gradoElegido(usuario))}: {kcal} kcal al día.
        {usuario.modo !== "Mantenimiento" && ` Tu mantenimiento son ${kcalMantenimiento} kcal.`}
      </small>

      <div className="campos">
        {numero("peso", "Peso (kg)")}
        {numero("altura", "Altura (cm)")}
        {numero("edad", "Edad")}
      </div>

      <div className="campos dos">
        <label>
          Sexo
          <select name="sexo" value={usuario.sexo} onChange={cambiar}>
            <option value="hombre">Hombre</option>
            <option value="mujer">Mujer</option>
          </select>
        </label>
        <label>
          Actividad
          <select name="actividad" value={usuario.actividad} onChange={cambiar}>
            {Object.entries(ACTIVIDADES).map(([valor, texto]) => (
              <option key={valor} value={valor}>{texto}</option>
            ))}
          </select>
        </label>
        {numero("proteinas", "Proteínas al día (g)")}
        {numero("carbohidratos", "Hidratos al día (g)")}
      </div>
      <small>
        Al cambiar de modo se ponen las proteínas y los hidratos recomendados para tu peso. Si los
        cambias a mano, se recuerdan en ese modo.
      </small>
    </div>
  );
}
