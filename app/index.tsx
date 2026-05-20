import React from "react";
import { SafeAreaView, ScrollView, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";

import colors from "../src/constants/colors";
import Button from "../src/components/Button";
import Card from "../src/components/Card";
import Header from "../src/components/Header";

export default function Home() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Header showSettings={true} />

        <View style={styles.hero}>
          <Text style={styles.heroText}>+ × - ÷</Text>
        </View>

        <Text style={styles.title}>¿Lista para calcular?</Text>
        <Text style={styles.subtitle}>
          Entrená tu mente con desafíos diarios de cálculo mental.
        </Text>

        <Button title="● Jugar" onPress={() => router.push("/configuracion")} style={styles.playButton} />

        <TouchableOpacity
          style={styles.cardLink}
          onPress={() => router.push("/estadisticas")}
          activeOpacity={0.86}
        >
          <Card style={styles.homeCard}>
            <Text style={styles.cardIcon}>▥</Text>
            <Text style={styles.cardTitle}>Estadísticas</Text>
            <Text style={styles.cardSubtitle}>Seguí tu progreso acumulado</Text>
            <View style={styles.smallButton}>
              <Text style={styles.smallButtonText}>Ver detalles</Text>
            </View>
          </Card>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cardLink}
          onPress={() => router.push("/historial")}
          activeOpacity={0.86}
        >
          <Card style={styles.homeCard}>
            <Text style={styles.cardIcon}>↺</Text>
            <Text style={styles.cardTitle}>Historial</Text>
            <Text style={styles.cardSubtitle}>Partidas recientes</Text>
            <View style={styles.smallButton}>
              <Text style={styles.smallButtonText}>Revisar</Text>
            </View>
          </Card>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.neutral },
  container: {
    flexGrow: 1,
    backgroundColor: colors.neutral,
    paddingHorizontal: 21,
    paddingTop: 22,
    paddingBottom: 38,
    alignItems: "center",
  },
  hero: {
    width: "100%",
    maxWidth: 430,
    height: 181,
    borderRadius: 20,
    backgroundColor: "#F3DADA",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 31,
  },
  heroText: { fontSize: 46, fontWeight: "900", color: colors.tertiary },
  title: { fontSize: 27, fontWeight: "900", color: colors.dark, textAlign: "center", marginBottom: 7 },
  subtitle: { fontSize: 14, color: colors.text, textAlign: "center", marginBottom: 22 },
  playButton: { marginTop: 10, marginBottom: 1 },
  cardLink: {
    width: "100%",
    maxWidth: 430,
  },
  homeCard: {
    minHeight: 171,
    marginTop: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  cardIcon: { fontSize: 19, color: colors.primaryDark, marginBottom: 11 },
  cardTitle: { color: colors.dark, fontWeight: "900", fontSize: 16, marginTop: 0 },
  cardSubtitle: { color: colors.text, fontSize: 13, marginTop: 5 },
  smallButton: {
    backgroundColor: colors.secondary,
    borderRadius: 6,
    paddingVertical: 8,
    width: 174,
    alignItems: "center",
    marginTop: 14,
  },
  smallButtonText: { color: colors.text, fontWeight: "700", fontSize: 12 },
});
