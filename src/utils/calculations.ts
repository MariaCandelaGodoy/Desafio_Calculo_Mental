export type DificultadKey = "facil" | "medio" | "dificil";
export type ModoJuego =
  | "clasico"
  | "verdaderoFalso"
  | "multipleChoice"
  | "contraReloj";

export const dificultades = {
  facil: {
    nombre: "Fácil",
    desc: "Sumas y restas simples",
    tiempo: 15,
    min: 1,
    max: 10,
    operaciones: ["+", "-"],
  },
  medio: {
    nombre: "Medio",
    desc: "Operaciones mixtas",
    tiempo: 10,
    min: 5,
    max: 30,
    operaciones: ["+", "-", "*"],
  },
  dificil: {
    nombre: "Difícil",
    desc: "Mayor dificultad",
    tiempo: 7,
    min: 10,
    max: 80,
    operaciones: ["+", "-", "*", "/"],
  },
} as const;

export type Operacion = {
  texto: string;
  resultado: number;
  esCorrecto?: boolean;
};

export type DetallePregunta = {
  id: number;
  expresion: string;
  respuestaUsuario: string;
  puntos: number;
  estado: "correcta" | "incorrecta" | "sinResponder";
};

export type Partida = {
  fecha: string;
  modo: ModoJuego;
  dificultad: string;
  dificultadKey: DificultadKey;
  iteraciones: number;
  puntaje: number;
  correctas: number;
  incorrectas: number;
  sinResponder: number;
  total: number;
  promedio: string;
  precision: number;
  rachaMaxima: number;
  puntosPorPregunta: number;
  totalPreguntas: number;
  detalles: DetallePregunta[];
};

export const random = (min: number, max: number) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

export const nombreModo = (modo: ModoJuego) => {
  if (modo === "clasico") return "Clásico";
  if (modo === "verdaderoFalso") return "Verdadero / Falso";
  if (modo === "multipleChoice") return "Múltiple Choice";
  return "Contra reloj";
};

export const calcularTiempoDinamico = (
  dificultadActual: DificultadKey,
  numeroRonda: number
) => {
  const tiempoBase = dificultades[dificultadActual].tiempo;
  const reduccion = (numeroRonda - 1) * 0.7;
  const tiempoMinimo =
    dificultadActual === "facil" ? 6 : dificultadActual === "medio" ? 5 : 4;

  return Math.max(tiempoBase - reduccion, tiempoMinimo);
};

export const calcularPuntos = (
  ok: boolean,
  sinResponder: boolean,
  tiempoUsado: number,
  dificultad: DificultadKey
) => {
  if (sinResponder) return -50;
  if (!ok) return -30;

  return tiempoUsado < dificultades[dificultad].tiempo * 0.75 ? 125 : 100;
};

export const generarOperacion = (
  dificultad: DificultadKey,
  modo: ModoJuego
): { operacion: Operacion; opciones: number[] } => {
  const config = dificultades[dificultad];
  const operador = config.operaciones[random(0, config.operaciones.length - 1)];

  let a = random(config.min, config.max);
  let b = random(config.min, config.max);

  if (operador === "/") {
    b = random(1, 10);
    const resultadoExacto = random(2, 12);
    a = b * resultadoExacto;
  }

  let resultado = 0;

  if (operador === "+") resultado = a + b;
  if (operador === "-") resultado = a - b;
  if (operador === "*") resultado = a * b;
  if (operador === "/") resultado = a / b;

  let operacion: Operacion;

  if (modo === "verdaderoFalso") {
    const esCorrecto = Math.random() > 0.5;
    const mostrado = esCorrecto ? resultado : resultado + random(1, 8);

    operacion = {
      texto: `${a} ${operador} ${b} = ${mostrado}`,
      resultado,
      esCorrecto,
    };
  } else {
    operacion = {
      texto: `${a} ${operador} ${b}`,
      resultado,
    };
  }

  let opciones: number[] = [];

  if (modo === "multipleChoice") {
    opciones = [resultado];

    while (opciones.length < 4) {
      const valor = resultado + random(-12, 12);
      if (!opciones.includes(valor)) opciones.push(valor);
    }

    opciones.sort(() => Math.random() - 0.5);
  }

  return { operacion, opciones };
};
