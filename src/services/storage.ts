import AsyncStorage from "@react-native-async-storage/async-storage";
import { Partida } from "../utils/calculations";

const HISTORIAL_KEY = "GODOYMATH_HISTORIAL";
const ULTIMA_PARTIDA_KEY = "GODOYMATH_ULTIMA_PARTIDA";

export const obtenerHistorial = async (): Promise<Partida[]> => {
  const data = await AsyncStorage.getItem(HISTORIAL_KEY);
  return data ? JSON.parse(data) : [];
};

export const guardarPartida = async (partida: Partida) => {
  const historialActual = await obtenerHistorial();
  const nuevoHistorial = [partida, ...historialActual];

  await AsyncStorage.setItem(HISTORIAL_KEY, JSON.stringify(nuevoHistorial));
  await AsyncStorage.setItem(ULTIMA_PARTIDA_KEY, JSON.stringify(partida));
};

export const obtenerUltimaPartida = async (): Promise<Partida | null> => {
  const data = await AsyncStorage.getItem(ULTIMA_PARTIDA_KEY);
  return data ? JSON.parse(data) : null;
};

export const borrarHistorial = async () => {
  await AsyncStorage.removeItem(HISTORIAL_KEY);
  await AsyncStorage.removeItem(ULTIMA_PARTIDA_KEY);
};
