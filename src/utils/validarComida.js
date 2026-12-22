const CAMPOS = { kcal: "Las kcal", protein: "Las proteínas", carbs: "Los carbohidratos" };

export default function validarComida(comida) {
  if (!comida.name.trim()) return "Ponle un nombre a la comida.";

  for (const campo in CAMPOS) {
    const valor = Number(comida[campo]);
    if (comida[campo] === "" || !Number.isFinite(valor) || valor < 0) {
      return `${CAMPOS[campo]} tienen que ser un número de 0 en adelante.`;
    }
  }

  return "";
}
