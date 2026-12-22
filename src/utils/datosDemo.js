const alimento = (id, name, kcal, protein, carbs, etiquetas) => ({
  id: `demo-${id}`,
  name,
  kcal,
  protein,
  carbs,
  nota: "",
  etiquetas,
});

export const ALIMENTOS_DEMO = [
  alimento("pavo", "Pechuga de pavo", 110, 24, 0, ["Carne"]),
  alimento("ternera", "Filete de ternera", 155, 22, 0, ["Carne"]),
  alimento("lomo", "Lomo de cerdo", 145, 22, 0, ["Carne"]),
  alimento("salmon", "Salmón", 200, 20, 0, ["Pescado"]),
  alimento("merluza", "Merluza", 80, 17, 0, ["Pescado", "Congelado"]),
  alimento("atun", "Atún al natural", 105, 24, 0, ["Pescado", "Rápido"]),
  alimento("brocoli", "Brócoli", 34, 2.8, 4, ["Verdura", "Congelado"]),
  alimento("tomate", "Tomate", 18, 0.9, 3.5, ["Verdura", "Rápido"]),
  alimento("calabacin", "Calabacín", 17, 1.2, 2.2, ["Verdura"]),
  alimento("platano", "Plátano", 89, 1.1, 20, ["Fruta", "Rápido"]),
  alimento("manzana", "Manzana", 52, 0.3, 12, ["Fruta", "Rápido"]),
  alimento("fresas", "Fresas", 32, 0.7, 6, ["Fruta"]),
  alimento("yogur", "Yogur natural", 61, 3.5, 4.7, ["Lácteos", "Rápido"]),
  alimento("queso", "Queso fresco batido", 46, 8, 3.5, ["Lácteos", "Rápido"]),
  alimento("leche", "Leche semidesnatada", 46, 3.3, 4.8, ["Lácteos"]),
  alimento("pasta", "Pasta cocida", 155, 5.5, 30, ["Cereales"]),
  alimento("avena", "Copos de avena", 370, 13, 59, ["Cereales"]),
  alimento("pan", "Pan integral", 245, 9, 41, ["Cereales", "Rápido"]),
  alimento("lentejas", "Lentejas cocidas", 116, 9, 16, ["Legumbres"]),
  alimento("garbanzos", "Garbanzos cocidos", 150, 8.5, 20, ["Legumbres"]),
  alimento("tortilla", "Tortilla de patata", 190, 6, 15, ["Platos"]),
  alimento("paella", "Paella de marisco", 155, 7, 21, ["Platos"]),
  alimento("huevo", "Huevo cocido", 150, 12.5, 1, []),
  alimento("almendras", "Almendras", 590, 21, 9, []),
];

const SEMANA = {
  Lunes: {
    comida: [["pavo", 200], ["pasta", 250], ["tomate", 150]],
    cena: [["merluza", 250], ["brocoli", 200]],
    batido: [["leche", 300], ["platano", 120]],
  },
  Martes: {
    comida: [["lentejas", 350], ["huevo", 120]],
    cena: [["tortilla", 200], ["tomate", 200]],
  },
  Miércoles: {
    comida: [["paella", 400]],
    cena: [["salmon", 180], ["calabacin", 250]],
  },
};

export function crearSemanaDemo() {
  const crear = ([id, grams]) => {
    const comida = ALIMENTOS_DEMO.find((demo) => demo.id === `demo-${id}`);
    return { ...comida, uid: `${comida.id}-${Math.random()}`, grams };
  };

  return Object.fromEntries(
    Object.entries(SEMANA).map(([dia, bloques]) => [
      dia,
      Object.fromEntries(
        Object.entries(bloques).map(([tipo, comidas]) => [tipo, comidas.map(crear)])
      ),
    ])
  );
}
