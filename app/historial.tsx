import React, { useEffect, useState } from "react";
import { SafeAreaView, ScrollView, View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";

import colors from "../src/constants/colors";
import Card from "../src/components/Card";
import Header from "../src/components/Header";
import Button from "../src/components/Button";
import { borrarHistorial, obtenerHistorial } from "../src/services/storage";
import { nombreModo, Partida } from "../src/utils/calculations";

export default function Historial() {
  const [historial, setHistorial] = useState<Partida[]>([]);

  useEffect(() => {
    cargar();
  }, []);

  const cargar = async () => {
    const data = await obtenerHistorial();
    setHistorial(data);
  };

  const mejorPuntaje = historial.length ? Math.max(...historial.map((item) => item.puntaje)) : 0;

  const limpiar = () => {
    Alert.alert("Borrar historial", "¿Querés borrar todas las partidas guardadas?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Borrar",
        style: "destructive",
        onPress: async () => {
          await borrarHistorial();
          setHistorial([]);
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Header showBack />

        <Card style={styles.bestCard}>
          <Text style={styles.bestLabel}>MEJOR PUNTAJE</Text>
          <Text style={styles.bestScore}>{mejorPuntaje}</Text>
          <Text style={styles.bestSub}>GodoyMath</Text>
        </Card>

        <Text style={styles.title}>Partidas recientes</Text>

        {historial.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Todavía no hay partidas</Text>
            <Text style={styles.emptyText}>Cuando juegues, tus resultados van a aparecer acá.</Text>
          </Card>
        ) : (
          historial.map((item, index) => (
            <View key={`${item.fecha}-${index}`} style={styles.historyItem}>
              <View style={styles.historyInfo}>
                <Text style={styles.historyTitle}>{nombreModo(item.modo)}</Text>
                <Text style={styles.historySub}>{item.fecha}</Text>
                <Text style={styles.historySub}>Dificultad: {item.dificultad}</Text>
                <Text style={styles.historySub}>Precisión: {item.precision}%</Text>
              </View>
              <Text style={styles.historyScore}>{item.puntaje}</Text>
            </View>
          ))
        )}

        {historial.length > 0 && <Button title="Borrar historial" variant="secondary" onPress={limpiar} />}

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
  bestCard: { alignItems: "center", borderRadius: 16, padding: 22, marginBottom: 18 },
  bestLabel: { color: colors.text, fontSize: 12, fontWeight: "900" },
  bestScore: { color: colors.primaryDark, fontSize: 34, fontWeight: "900", marginTop: 5 },
  bestSub: { color: colors.text, fontSize: 12, marginTop: 3 },
  title: { width: "100%", maxWidth: 430, fontSize: 24, fontWeight: "900", color: colors.dark, marginBottom: 8 },
  emptyCard: { alignItems: "center" },
  emptyTitle: { fontSize: 18, color: colors.dark, fontWeight: "900" },
  emptyText: { marginTop: 6, color: colors.text, textAlign: "center" },
  historyItem: {
    width: "100%",
    maxWidth: 430,
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginVertical: 7,
    flexDirection: "row",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: colors.border,
  },
  historyInfo: { flex: 1, paddingRight: 8 },
  historyTitle: { color: colors.dark, fontWeight: "900", fontSize: 16 },
  historySub: { color: colors.text, fontSize: 12, marginTop: 3 },
  historyScore: { color: colors.primaryDark, fontSize: 22, fontWeight: "900" },
});
