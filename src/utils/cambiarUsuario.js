import calcularObjetivos from "./calcularObjetivos";

const mitad = ([minimo, maximo]) => String(Math.round((minimo + maximo) / 2));

function objetivosRecomendados(usuario) {
  const { proteinasRecomendadas, carbohidratosRecomendados } = calcularObjetivos(usuario);
  return {
    proteinas: mitad(proteinasRecomendadas),
    carbohidratos: mitad(carbohidratosRecomendados),
  };
}

function usaRecomendados(usuario) {
  const { proteinas, carbohidratos } = objetivosRecomendados(usuario);
  return usuario.proteinas === proteinas && usuario.carbohidratos === carbohidratos;
}

function cambiarModo(usuario, modo) {
  const { proteinas, carbohidratos } = usuario;
  const propios = { ...usuario.objetivosPropios };

  if (usaRecomendados(usuario)) delete propios[usuario.modo];
  else propios[usuario.modo] = { proteinas, carbohidratos };

  const nuevo = { ...usuario, modo, objetivosPropios: propios };
  return { ...nuevo, ...(propios[modo] ?? objetivosRecomendados(nuevo)) };
}

export default function cambiarUsuario(usuario, campo, valor) {
  if (campo === "modo") return cambiarModo(usuario, valor);
  if (campo === "grado") {
    return { ...usuario, grados: { ...usuario.grados, [usuario.modo]: valor } };
  }

  const nuevo = { ...usuario, [campo]: valor };
  const seguirPeso = campo === "peso" && usaRecomendados(usuario);
  return seguirPeso ? { ...nuevo, ...objetivosRecomendados(nuevo) } : nuevo;
}
