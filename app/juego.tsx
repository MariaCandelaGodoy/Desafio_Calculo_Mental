import React, { useEffect, useRef, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  Animated,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import colors from "../src/constants/colors";
import Button from "../src/components/Button";
import Card from "../src/components/Card";
import Header from "../src/components/Header";
import {
  calcularPuntos,
  calcularTiempoDinamico,
  DetallePregunta,
  DificultadKey,
  dificultades,
  generarOperacion,
  ModoJuego,
  Operacion,
  Partida,
} from "../src/utils/calculations";
import { guardarPartida } from "../src/services/storage";
import { useAudioPlayer } from "expo-audio";

export default function Juego() {
  const params = useLocalSearchParams<{
    modo?: string;
    dificultad?: string;
    iteraciones?: string;
  }>();

  const modo = (params.modo as ModoJuego) || "multipleChoice";
  const dificultad = (params.dificultad as DificultadKey) || "facil";
  const iteraciones = Number(params.iteraciones || "10");

  const [operacion, setOperacion] = useState<Operacion | null>(null);
  const [opciones, setOpciones] = useState<number[]>([]);
  const [respuesta, setRespuesta] = useState("");
  const [ronda, setRonda] = useState(1);

  const [puntaje, setPuntaje] = useState(0);
  const [correctas, setCorrectas] = useState(0);
  const [incorrectas, setIncorrectas] = useState(0);
  const [sinResponder, setSinResponder] = useState(0);

  const [rachaActual, setRachaActual] = useState(0);
  const [rachaMaxima, setRachaMaxima] = useState(0);

  const [tiempos, setTiempos] = useState<number[]>([]);
  const [tiempoRestante, setTiempoRestante] = useState(0);
  const [tiempoTotal, setTiempoTotal] = useState(60);

  const [detalles, setDetalles] = useState<DetallePregunta[]>([]);
  const [feedback, setFeedback] = useState<"correcta" | "incorrecta" | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const inicioPregunta = useRef(Date.now());
  const animacionPregunta = useRef(new Animated.Value(0)).current;
  const bloqueado = useRef(false);

  const sonidoCorrecto = useAudioPlayer(require("../assets/sounds/correct.wav"));
  const sonidoIncorrecto = useAudioPlayer(require("../assets/sounds/wrong.wav"));

  const reproducirSonido = (correcta: boolean) => {
    try {
      const player = correcta ? sonidoCorrecto : sonidoIncorrecto;
      player.seekTo(0);
      player.play();
    } catch (error) {
      console.log("No se pudo reproducir el sonido", error);
    }
  };

  useEffect(() => {
    crearNuevaPregunta(1);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (operacion) iniciarTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [operacion]);

  const crearNuevaPregunta = (numeroRonda: number) => {
    bloqueado.current = false;
    setFeedback(null);

    const nueva = generarOperacion(dificultad, modo);
    setOperacion(nueva.operacion);
    setOpciones(nueva.opciones);
    setRespuesta("");

    const tiempo = Math.ceil(calcularTiempoDinamico(dificultad, numeroRonda));
    setTiempoRestante(tiempo);

    inicioPregunta.current = Date.now();

    animacionPregunta.setValue(0);
    Animated.spring(animacionPregunta, {
      toValue: 1,
      friction: 5,
      tension: 80,
      useNativeDriver: true,
    }).start();
  };

  const iniciarTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      if (modo === "contraReloj") {
        setTiempoTotal((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            procesarRespuesta(false, true, "Sin responder");
            return 0;
          }
          return prev - 1;
        });
      } else {
        setTiempoRestante((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            procesarRespuesta(false, true, "Sin responder");
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
  };

  const procesarRespuesta = (
    esCorrecta: boolean,
    quedoSinResponder = false,
    respuestaMostrada?: string
  ) => {
    if (!operacion || bloqueado.current) return;
    bloqueado.current = true;

    if (timerRef.current) clearInterval(timerRef.current);

    const estadoFeedback = esCorrecta && !quedoSinResponder ? "correcta" : "incorrecta";
    setFeedback(estadoFeedback);

    reproducirSonido(estadoFeedback === "correcta");

    const tiempoUsado = (Date.now() - inicioPregunta.current) / 1000;
    const puntos = calcularPuntos(esCorrecta, quedoSinResponder, tiempoUsado, dificultad);

    const nuevasCorrectas = correctas + (esCorrecta && !quedoSinResponder ? 1 : 0);
    const nuevasIncorrectas = incorrectas + (!esCorrecta && !quedoSinResponder ? 1 : 0);
    const nuevasSinResponder = sinResponder + (quedoSinResponder ? 1 : 0);
    const nuevoPuntaje = puntaje + puntos;
    const nuevosTiempos = [...tiempos, tiempoUsado];

    const nuevaRachaActual = esCorrecta && !quedoSinResponder ? rachaActual + 1 : 0;
    const nuevaRachaMaxima = Math.max(rachaMaxima, nuevaRachaActual);

    setCorrectas(nuevasCorrectas);
    setIncorrectas(nuevasIncorrectas);
    setSinResponder(nuevasSinResponder);
    setPuntaje(nuevoPuntaje);
    setTiempos(nuevosTiempos);
    setRachaActual(nuevaRachaActual);
    setRachaMaxima(nuevaRachaMaxima);

    const expresionDetalle =
      modo === "verdaderoFalso"
        ? operacion.texto
        : `${operacion.texto} = ${operacion.resultado}`;

    const nuevoDetalle: DetallePregunta = {
      id: ronda,
      expresion: expresionDetalle,
      respuestaUsuario: respuestaMostrada ?? (quedoSinResponder ? "Sin responder" : respuesta || "-"),
      puntos,
      estado: quedoSinResponder ? "sinResponder" : esCorrecta ? "correcta" : "incorrecta",
    };

    const nuevosDetalles = [...detalles, nuevoDetalle];
    setDetalles(nuevosDetalles);

    const finDePartida = modo === "contraReloj" ? !esCorrecta || quedoSinResponder : ronda >= iteraciones;

    setTimeout(() => {
      if (finDePartida) {
        finalizarPartida(
          nuevoPuntaje,
          nuevasCorrectas,
          nuevasIncorrectas,
          nuevasSinResponder,
          nuevosTiempos,
          nuevosDetalles,
          nuevaRachaMaxima
        );
      } else {
        const proximaRonda = ronda + 1;
        setRonda(proximaRonda);
        crearNuevaPregunta(proximaRonda);
      }
    }, 450);
  };

  const finalizarPartida = async (
    puntajeFinal: number,
    correctasFinal: number,
    incorrectasFinal: number,
    sinResponderFinal: number,
    tiemposFinales: number[],
    detallesFinales: DetallePregunta[],
    rachaMaxFinal: number
  ) => {
    const totalPreguntas = correctasFinal + incorrectasFinal + sinResponderFinal;

    const promedio = tiemposFinales.length
      ? (tiemposFinales.reduce((acc, item) => acc + item, 0) / tiemposFinales.length).toFixed(2)
      : "0.00";

    const precision = totalPreguntas ? Math.round((correctasFinal / totalPreguntas) * 100) : 0;
    const puntosPorPregunta = totalPreguntas ? Math.round(puntajeFinal / totalPreguntas) : 0;

    const partida: Partida = {
      fecha: new Date().toLocaleString(),
      modo,
      dificultad: dificultades[dificultad].nombre,
      dificultadKey: dificultad,
      iteraciones,
      puntaje: puntajeFinal,
      correctas: correctasFinal,
      incorrectas: incorrectasFinal,
      sinResponder: sinResponderFinal,
      total: totalPreguntas,
      promedio,
      precision,
      rachaMaxima: rachaMaxFinal,
      puntosPorPregunta,
      totalPreguntas,
      detalles: detallesFinales,
    };

    await guardarPartida(partida);
    router.replace("/resultado");
  };

  const responderClasico = () => {
    if (!operacion) return;

    if (respuesta.trim() === "") {
      Alert.alert("Atención", "Ingresá una respuesta.");
      return;
    }

    const ok = Number(respuesta) === operacion.resultado;
    procesarRespuesta(ok, false, respuesta);
  };

  const tiempoVisible = modo === "contraReloj" ? tiempoTotal : tiempoRestante;
  const tiempoBase = modo === "contraReloj" ? 60 : Math.ceil(calcularTiempoDinamico(dificultad, ronda));
  const progreso = `${Math.max((tiempoVisible / tiempoBase) * 100, 0)}%` as const;

  const feedbackStyle =
    feedback === "correcta"
      ? styles.feedbackCorrect
      : feedback === "incorrecta"
      ? styles.feedbackWrong
      : undefined;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Header showBack />

        <Text style={styles.title}>¡A calcular!</Text>

        <View style={styles.timeRow}>
          <Text style={styles.timeLabel}>{modo === "contraReloj" ? "TIEMPO TOTAL" : "TIEMPO RESTANTE"}</Text>
          <Text style={styles.timeValue}>{tiempoVisible}s</Text>
        </View>

        <View style={styles.progressBackground}>
          <View style={[styles.progressFill, { width: progreso }]} />
        </View>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Puntaje</Text>
            <Text style={styles.statValue}>{puntaje}</Text>
          </Card>

          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Ronda</Text>
            <Text style={styles.statValue}>{modo === "contraReloj" ? ronda : `${ronda}/${iteraciones}`}</Text>
          </Card>
        </View>

        {operacion && (
          <Animated.View
            style={[
              styles.questionWrap,
              {
                transform: [
                  {
                    scale: animacionPregunta.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }),
                  },
                ],
                opacity: animacionPregunta,
              },
            ]}
          >
            <Card style={feedbackStyle ? [styles.questionCard, feedbackStyle] : styles.questionCard}>
              <Text style={styles.questionText}>{operacion.texto}</Text>
              {feedback && (
                <Text style={[styles.feedbackText, feedback === "correcta" ? styles.feedbackTextOk : styles.feedbackTextBad]}>
                  {feedback === "correcta" ? "¡Correcto!" : "Incorrecto"}
                </Text>
              )}
            </Card>
          </Animated.View>
        )}

        <Text style={styles.hint}>💡 Pensalo rápido y respondé antes de que termine el tiempo</Text>

        {modo === "clasico" && (
          <>
            <TextInput
              style={styles.input}
              placeholder="Ingresá tu respuesta"
              keyboardType="numeric"
              value={respuesta}
              onChangeText={setRespuesta}
            />
            <Button title="Responder" onPress={responderClasico} />
          </>
        )}

        {modo === "verdaderoFalso" && (
          <View style={styles.answersGrid}>
            <TouchableOpacity
              style={styles.answerPrimary}
              onPress={() => procesarRespuesta(operacion?.esCorrecto === true, false, "Verdadero")}
            >
              <Text style={styles.answerText}>Verdadero</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.answerSecondary}
              onPress={() => procesarRespuesta(operacion?.esCorrecto === false, false, "Falso")}
            >
              <Text style={styles.answerText}>Falso</Text>
            </TouchableOpacity>
          </View>
        )}

        {modo === "multipleChoice" && (
          <View style={styles.answersGrid}>
            {opciones.map((op, index) => (
              <TouchableOpacity
                key={index}
                style={index % 2 === 0 ? styles.answerPrimary : styles.answerSecondary}
                onPress={() => procesarRespuesta(op === operacion?.resultado, false, String(op))}
              >
                <Text style={styles.answerText}>{op}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.neutral },
  container: {
    flexGrow: 1,
    backgroundColor: colors.neutral,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
    alignItems: "center",
  },
  title: { width: "100%", maxWidth: 430, fontSize: 22, fontWeight: "900", color: colors.dark, marginBottom: 10 },
  timeRow: { width: "100%", maxWidth: 430, flexDirection: "row", justifyContent: "space-between" },
  timeLabel: { color: colors.text, fontSize: 13, fontWeight: "900" },
  timeValue: { color: colors.primaryDark, fontSize: 22, fontWeight: "900" },
  progressBackground: {
    width: "100%",
    maxWidth: 430,
    height: 8,
    backgroundColor: "#E7E3DD",
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 10,
    marginBottom: 14,
  },
  progressFill: { height: "100%", backgroundColor: colors.primaryDark },
  statsRow: { width: "100%", maxWidth: 430, flexDirection: "row", gap: 12, marginBottom: 16 },
  statCard: { flex: 1, alignItems: "center" },
  statLabel: { color: colors.text, fontSize: 14, fontWeight: "800" },
  statValue: { color: colors.dark, fontSize: 28, fontWeight: "900", marginTop: 4 },
  questionWrap: { width: "100%", maxWidth: 430 },
  questionCard: { height: 180, justifyContent: "center", alignItems: "center" },
  questionText: { fontSize: 46, fontWeight: "900", color: colors.dark },
  feedbackCorrect: { backgroundColor: colors.softGreen, borderColor: colors.green, borderWidth: 2 },
  feedbackWrong: { backgroundColor: colors.softRed, borderColor: colors.red, borderWidth: 2 },
  feedbackText: { marginTop: 10, fontSize: 18, fontWeight: "900" },
  feedbackTextOk: { color: colors.green },
  feedbackTextBad: { color: colors.red },
  hint: {
    width: "100%",
    maxWidth: 430,
    backgroundColor: colors.secondary,
    color: colors.text,
    padding: 14,
    borderRadius: 18,
    marginTop: 16,
    marginBottom: 14,
    fontSize: 15,
  },
  input: {
    width: "100%",
    maxWidth: 430,
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E1D7CF",
    padding: 14,
    textAlign: "center",
    fontSize: 18,
    color: colors.text,
  },
  answersGrid: { width: "100%", maxWidth: 430, flexDirection: "row", flexWrap: "wrap", gap: 12, justifyContent: "center" },
  answerPrimary: {
    width: "47%",
    backgroundColor: colors.primary,
    paddingVertical: 22,
    borderRadius: 14,
    alignItems: "center",
    borderBottomWidth: 4,
    borderBottomColor: colors.text,
  },
  answerSecondary: {
    width: "47%",
    backgroundColor: colors.secondary,
    paddingVertical: 22,
    borderRadius: 14,
    alignItems: "center",
    borderBottomWidth: 4,
    borderBottomColor: colors.text,
  },
  answerText: { color: colors.dark, fontWeight: "900", fontSize: 22 },
});
