import React, { useEffect, useMemo, useState } from "react";
import { SafeAreaView, ScrollView, View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import Svg, { Circle, Line, Polygon, Text as SvgText } from "react-native-svg";

import colors from "../src/constants/colors";
import Card from "../src/components/Card";
import Header from "../src/components/Header";
import { nombreModo, Partida } from "../src/utils/calculations";
import { obtenerUltimaPartida } from "../src/services/storage";

function RadarChart({ precision, velocidad, racha, puntaje, rondas }: {
  precision: number;
  velocidad: number;
  racha: number;
  puntaje: number;
  rondas: number;
}) {
  const size = 220;
  const center = size / 2;
  const radius = 70;
  const labels = ["Precisión", "Velocidad", "Racha", "Puntaje", "Rondas"];
  const values = [precision, velocidad, racha, puntaje, rondas].map((v) => Math.max(0, Math.min(v, 1)));

  const polar = (index: number, value: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / labels.length;
    const r = radius * value;
    return { x: center + Math.cos(angle) * r, y: center + Math.sin(angle) * r };
  };

  const dataPoints = values.map((v, i) => {
    const p = polar(i, v);
    return `${p.x},${p.y}`;
  });

  return (
    <Svg width={size} height={size}>
      {[0.2, 0.4, 0.6, 0.8, 1].map((level) => {
        const points = labels.map((_, i) => {
          const p = polar(i, level);
          return `${p.x},${p.y}`;
        }).join(" ");
        return <Polygon key={level} points={points} fill="none" stroke="#D8B08C" strokeWidth="1" />;
      })}

      {labels.map((_, i) => {
        const end = polar(i, 1);
        return <Line key={i} x1={center} y1={center} x2={end.x} y2={end.y} stroke="#D8B08C" strokeWidth="1" />;
      })}

      <Polygon points={dataPoints.join(" ")} fill="rgba(206, 94, 133, 0.22)" stroke="#CE5E85" strokeWidth="2" />

      {values.map((v, i) => {
        const p = polar(i, v);
        return <Circle key={`p-${i}`} cx={p.x} cy={p.y} r="4" fill="#CE5E85" />;
      })}

      {labels.map((label, i) => {
        const p = polar(i, 1.23);
        return (
          <SvgText key={label} x={p.x} y={p.y} fontSize="11" fill="#8A6C53" textAnchor="middle">
            {label}
          </SvgText>
        );
      })}
    </Svg>
  );
}

export default function Resultado() {
  const [partida, setPartida] = useState<Partida | null>(null);

  useEffect(() => {
    cargar();
  }, []);

  const cargar = async () => {
    const data = await obtenerUltimaPartida();
    setPartida(data);
  };

  const radarData = useMemo(() => {
    if (!partida) return { precision: 0, velocidad: 0, racha: 0, puntaje: 0, rondas: 0 };
    return {
      precision: partida.precision / 100,
      velocidad: Math.max(0, 1 - Number(partida.promedio) / 15),
      racha: partida.totalPreguntas ? partida.rachaMaxima / partida.totalPreguntas : 0,
      puntaje: Math.max(0, Math.min((partida.puntosPorPregunta + 50) / 150, 1)),
      rondas: Math.min(partida.totalPreguntas / 10, 1),
    };
  }, [partida]);

  if (!partida) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingWrap}>
          <Text style={styles.loadingText}>Cargando resultados...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const jugarOtraVez = () => {
    router.replace({
      pathname: "/juego",
      params: {
        modo: partida.modo,
        dificultad: partida.dificultadKey,
        iteraciones: String(partida.iteraciones || 10),
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Header showSettings={false} />

        <View style={styles.scoreCircle}>
          <Text style={styles.scoreNumber}>{partida.puntaje}</Text>
          <Text style={styles.scoreLabel}>puntos</Text>
        </View>

        <View style={styles.grid}>
          <Card style={styles.smallCard}>
            <Text style={[styles.smallValue, { color: colors.green }]}>{partida.correctas}</Text>
            <Text style={styles.smallLabel}>Correctas</Text>
          </Card>

          <Card style={styles.smallCard}>
            <Text style={[styles.smallValue, { color: colors.red }]}>{partida.incorrectas}</Text>
            <Text style={styles.smallLabel}>Incorrectas</Text>
          </Card>

          <Card style={styles.smallCard}>
            <Text style={[styles.smallValue, { color: colors.accent }]}>{partida.precision}%</Text>
            <Text style={styles.smallLabel}>Precisión</Text>
          </Card>

          <Card style={styles.smallCard}>
            <Text style={styles.smallValue}>{partida.rachaMaxima}</Text>
            <Text style={styles.smallLabel}>Racha máx.</Text>
          </Card>

          <Card style={styles.smallCard}>
            <Text style={styles.smallValue}>{partida.puntosPorPregunta}</Text>
            <Text style={styles.smallLabel}>Pts / pregunta</Text>
          </Card>

          <Card style={styles.smallCard}>
            <Text style={styles.smallValue}>{partida.totalPreguntas}</Text>
            <Text style={styles.smallLabel}>Total pregs.</Text>
          </Card>
        </View>

        <View style={styles.chipsRow}>
          <View style={styles.chip}><Text style={styles.chipText}>{nombreModo(partida.modo)}</Text></View>
          <View style={styles.chip}><Text style={styles.chipText}>{partida.dificultad}</Text></View>
        </View>

        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Rendimiento</Text>
          <View style={styles.chartWrap}>
            <RadarChart
              precision={radarData.precision}
              velocidad={radarData.velocidad}
              racha={radarData.racha}
              puntaje={radarData.puntaje}
              rondas={radarData.rondas}
            />
          </View>
        </Card>

        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Detalle</Text>
          <View style={styles.listWrap}>
            {partida.detalles.map((item) => (
              <View key={item.id} style={styles.rowItem}>
                <Text style={styles.rowIndex}>{item.id}.</Text>
                <View style={styles.expressionWrap}>
                  <Text style={styles.rowExpression}>{item.expresion}</Text>
                  <Text style={styles.answerText}>Tu respuesta: {item.respuestaUsuario}</Text>
                </View>
                <View style={[styles.pointsBadge, item.estado === "correcta" ? styles.badgeOk : item.estado === "incorrecta" ? styles.badgeBad : styles.badgeNeutral]}>
                  <Text style={[styles.pointsText, item.estado === "correcta" ? styles.pointsTextOk : item.estado === "incorrecta" ? styles.pointsTextBad : styles.pointsTextNeutral]}>
                    {item.puntos > 0 ? `+${item.puntos}` : item.puntos}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </Card>

        <View style={styles.buttonsRow}>
          <TouchableOpacity style={styles.primaryBtn} onPress={jugarOtraVez}>
            <Text style={styles.primaryBtnText}>Jugar otra vez</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryBtn} onPress={() => router.replace("/")}>
            <Text style={styles.secondaryBtnText}>Inicio</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.neutral },
  loadingWrap: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.neutral },
  loadingText: { color: colors.text, fontSize: 16, fontWeight: "700" },
  container: {
    backgroundColor: colors.neutral,
    paddingHorizontal: 6,
    paddingTop: 18,
    paddingBottom: 24,
    alignItems: "center",
  },
  scoreCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
    borderColor: colors.accent,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.white,
    marginBottom: 18,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  scoreNumber: { fontSize: 54, fontWeight: "900", color: colors.accent, lineHeight: 58 },
  scoreLabel: { fontSize: 18, color: "#A57953" },
  grid: { width: "100%", flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 14 },
  smallCard: {
    width: "31.5%",
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 14,
    shadowColor: "#B98756",
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  smallValue: { fontSize: 22, fontWeight: "900", color: colors.primaryDark },
  smallLabel: { marginTop: 4, fontSize: 12, color: "#B07F4D", textAlign: "center" },
  chipsRow: { width: "100%", flexDirection: "row", justifyContent: "center", gap: 12, marginTop: 16, marginBottom: 16 },
  chip: { borderWidth: 2, borderColor: "#C58A4D", borderRadius: 999, paddingVertical: 8, paddingHorizontal: 16, backgroundColor: colors.neutral },
  chipText: { color: "#8C572B", fontWeight: "800", fontSize: 16 },
  sectionCard: {
    width: "100%",
    borderRadius: 22,
    marginBottom: 16,
    shadowColor: "#B98756",
    shadowOpacity: 0.14,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  sectionTitle: { fontSize: 18, fontWeight: "900", color: "#3D2A18", marginBottom: 8 },
  chartWrap: { alignItems: "center", justifyContent: "center", paddingTop: 8 },
  listWrap: { marginTop: 6 },
  rowItem: { flexDirection: "row", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#E9CBAF" },
  rowIndex: { width: 26, color: "#A67C52", fontSize: 15 },
  expressionWrap: { flex: 1 },
  rowExpression: { fontSize: 18, fontWeight: "800", color: "#2F1E10" },
  answerText: { marginTop: 2, fontSize: 12, color: colors.text },
  pointsBadge: { minWidth: 52, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 12, alignItems: "center" },
  badgeOk: { backgroundColor: colors.softGreen },
  badgeBad: { backgroundColor: colors.softRed },
  badgeNeutral: { backgroundColor: "#ECECEC" },
  pointsText: { fontWeight: "900", fontSize: 15 },
  pointsTextOk: { color: "#0E9F6E" },
  pointsTextBad: { color: colors.red },
  pointsTextNeutral: { color: "#6B7280" },
  buttonsRow: { width: "100%", flexDirection: "row", gap: 12, marginTop: 2 },
  primaryBtn: { flex: 1, backgroundColor: colors.primaryDark, borderRadius: 16, paddingVertical: 14, alignItems: "center" },
  primaryBtnText: { color: colors.white, fontWeight: "900", fontSize: 16 },
  secondaryBtn: { flex: 1, backgroundColor: colors.secondary, borderRadius: 16, paddingVertical: 14, alignItems: "center" },
  secondaryBtnText: { color: colors.text, fontWeight: "900", fontSize: 16 },
});
