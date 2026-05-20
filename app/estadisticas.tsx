import React, { useEffect, useState } from "react";
import { SafeAreaView, ScrollView, View, Text, StyleSheet } from "react-native";

import colors from "../src/constants/colors";
import Card from "../src/components/Card";
import Header from "../src/components/Header";
import { obtenerHistorial } from "../src/services/storage";
import { Partida } from "../src/utils/calculations";

export default function Estadisticas() {
  const [historial, setHistorial] = useState<Partida[]>([]);

  useEffect(() => {
    cargar();
  }, []);

  const cargar = async () => {
    const data = await obtenerHistorial();
    setHistorial(data);
  };

  const totalPartidas = historial.length;
  const totalCorrectas = historial.reduce((acc, item) => acc + item.correctas, 0);
  const totalIncorrectas = historial.reduce((acc, item) => acc + item.incorrectas, 0);
  const totalSinResponder = historial.reduce((acc, item) => acc + item.sinResponder, 0);
  const totalPreguntas = totalCorrectas + totalIncorrectas + totalSinResponder;

  const precisionGlobal = totalPreguntas ? Math.round((totalCorrectas / totalPreguntas) * 100) : 0;
  const puntajePromedio = totalPartidas ? Math.round(historial.reduce((acc, item) => acc + item.puntaje, 0) / totalPartidas) : 0;
  const mejorPuntaje = totalPartidas ? Math.max(...historial.map((item) => item.puntaje)) : 0;
  const tiempoPromedio = totalPartidas ? (historial.reduce((acc, item) => acc + Number(item.promedio), 0) / totalPartidas).toFixed(2) : "0.00";

  const porcentajeCorrectas = totalPreguntas ? (`${(totalCorrectas / totalPreguntas) * 100}%` as const) : "0%";
  const porcentajeIncorrectas = totalPreguntas ? (`${(totalIncorrectas / totalPreguntas) * 100}%` as const) : "0%";
  const porcentajeSinResponder = totalPreguntas ? (`${(totalSinResponder / totalPreguntas) * 100}%` as const) : "0%";

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Header showBack />
        <Text style={styles.title}>Estadísticas generales</Text>

        {totalPartidas === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Todavía no hay datos</Text>
            <Text style={styles.emptyText}>Jugá una partida para empezar a generar estadísticas.</Text>
          </Card>
        ) : (
          <>
            <Card style={styles.mainCard}>
              <Text style={styles.mainLabel}>PRECISIÓN GLOBAL</Text>
              <Text style={styles.mainValue}>{precisionGlobal}%</Text>
              <Text style={styles.mainText}>Calculada sobre todas las preguntas jugadas.</Text>
            </Card>

            <View style={styles.grid}>
              <Card style={styles.smallCard}>
                <Text style={styles.smallLabel}>Partidas</Text>
                <Text style={styles.smallValue}>{totalPartidas}</Text>
              </Card>

              <Card style={styles.smallCard}>
                <Text style={styles.smallLabel}>Mejor puntaje</Text>
                <Text style={styles.smallValue}>{mejorPuntaje}</Text>
              </Card>

              <Card style={styles.smallCard}>
                <Text style={styles.smallLabel}>Prom. puntos</Text>
                <Text style={styles.smallValue}>{puntajePromedio}</Text>
              </Card>

              <Card style={styles.smallCard}>
                <Text style={styles.smallLabel}>Prom. tiempo</Text>
                <Text style={styles.smallValue}>{tiempoPromedio}s</Text>
              </Card>
            </View>

            <Card style={styles.chartCard}>
              <Text style={styles.sectionTitle}>Rendimiento acumulado</Text>

              <View style={styles.chartLine}>
                <View style={styles.chartLabelRow}>
                  <Text style={styles.chartLabel}>Correctas</Text>
                  <Text style={styles.chartValue}>{totalCorrectas}</Text>
                </View>
                <View style={styles.chartBg}><View style={[styles.barCorrect, { width: porcentajeCorrectas }]} /></View>
              </View>

              <View style={styles.chartLine}>
                <View style={styles.chartLabelRow}>
                  <Text style={styles.chartLabel}>Incorrectas</Text>
                  <Text style={styles.chartValue}>{totalIncorrectas}</Text>
                </View>
                <View style={styles.chartBg}><View style={[styles.barWrong, { width: porcentajeIncorrectas }]} /></View>
              </View>

              <View style={styles.chartLine}>
                <View style={styles.chartLabelRow}>
                  <Text style={styles.chartLabel}>Sin responder</Text>
                  <Text style={styles.chartValue}>{totalSinResponder}</Text>
                </View>
                <View style={styles.chartBg}><View style={[styles.barNeutral, { width: porcentajeSinResponder }]} /></View>
              </View>
            </Card>

            <Card style={styles.resumeCard}>
              <Text style={styles.sectionTitle}>Resumen acumulado</Text>
              <Text style={styles.resumeText}>Total de preguntas jugadas: {totalPreguntas}</Text>
              <Text style={styles.resumeText}>Total de respuestas correctas: {totalCorrectas}</Text>
              <Text style={styles.resumeText}>Total de respuestas incorrectas: {totalIncorrectas}</Text>
              <Text style={styles.resumeText}>Total sin responder: {totalSinResponder}</Text>
            </Card>
          </>
        )}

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
    paddingTop: 18,
    paddingBottom: 30,
    alignItems: "center",
  },
  title: { width: "100%", maxWidth: 430, fontSize: 24, fontWeight: "900", color: colors.dark, marginBottom: 8 },
  emptyCard: { marginTop: 14, alignItems: "center" },
  emptyTitle: { fontSize: 18, color: colors.dark, fontWeight: "900" },
  emptyText: { marginTop: 6, color: colors.text, textAlign: "center" },
  mainCard: { alignItems: "center", marginTop: 10, marginBottom: 14, borderRadius: 18, padding: 22 },
  mainLabel: { color: colors.text, fontSize: 12, fontWeight: "900" },
  mainValue: { color: colors.primaryDark, fontSize: 42, fontWeight: "900", marginTop: 5 },
  mainText: { color: colors.text, fontSize: 12, marginTop: 5, textAlign: "center" },
  grid: { width: "100%", maxWidth: 430, flexDirection: "row", flexWrap: "wrap", gap: 10 },
  smallCard: { width: "48%", borderRadius: 14, padding: 16 },
  smallLabel: { color: colors.text, fontSize: 12, fontWeight: "800" },
  smallValue: { color: colors.dark, fontSize: 24, fontWeight: "900", marginTop: 5 },
  chartCard: { marginTop: 14, borderRadius: 16 },
  sectionTitle: { color: colors.dark, fontSize: 16, fontWeight: "900", marginBottom: 10 },
  chartLine: { marginBottom: 10 },
  chartLabelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  chartLabel: { color: colors.text, fontSize: 12, fontWeight: "800" },
  chartValue: { color: colors.primaryDark, fontSize: 12, fontWeight: "900" },
  chartBg: { width: "100%", height: 10, backgroundColor: "#E7E3DD", borderRadius: 20, overflow: "hidden" },
  barCorrect: { height: "100%", backgroundColor: "#9BBF9B", borderRadius: 20 },
  barWrong: { height: "100%", backgroundColor: "#C9A6A6", borderRadius: 20 },
  barNeutral: { height: "100%", backgroundColor: colors.tertiary, borderRadius: 20 },
  resumeCard: { marginTop: 14, borderRadius: 16 },
  resumeText: { color: colors.text, marginVertical: 2, fontSize: 13 },
});
