import React, { useState } from "react";
import { SafeAreaView, ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";

import colors from "../src/constants/colors";
import Button from "../src/components/Button";
import Header from "../src/components/Header";
import { DificultadKey, dificultades, ModoJuego, nombreModo } from "../src/utils/calculations";

export default function Configuracion() {
  const [modo, setModo] = useState<ModoJuego>("multipleChoice");
  const [dificultad, setDificultad] = useState<DificultadKey>("facil");
  const [iteraciones, setIteraciones] = useState("10");

  const iniciarJuego = () => {
    router.push({
      pathname: "/juego",
      params: { modo, dificultad, iteraciones: iteraciones || "10" },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Header showBack />
        <Text style={styles.titleLeft}>Configuración</Text>

        <Text style={styles.label}>Dificultad</Text>
        {Object.keys(dificultades).map((key) => {
          const item = key as DificultadKey;
          return (
            <TouchableOpacity
              key={item}
              style={[styles.optionCard, dificultad === item && styles.optionActive]}
              onPress={() => setDificultad(item)}
              activeOpacity={0.86}
            >
              <Text style={styles.optionIcon}>{item === "facil" ? "☻" : item === "medio" ? "◉" : "ϟ"}</Text>
              <Text style={styles.optionTitle}>{dificultades[item].nombre}</Text>
              <Text style={styles.optionDesc}>{dificultades[item].desc}</Text>
            </TouchableOpacity>
          );
        })}

        <Text style={styles.label}>Modo de juego</Text>
        <View style={styles.modeGrid}>
          {(["clasico", "verdaderoFalso", "multipleChoice", "contraReloj"] as ModoJuego[]).map((item) => (
            <TouchableOpacity
              key={item}
              style={[styles.modeButton, modo === item && styles.modeActive]}
              onPress={() => setModo(item)}
              activeOpacity={0.86}
            >
              <Text style={[styles.modeText, modo === item && { color: colors.white }]}>{nombreModo(item)}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {modo !== "contraReloj" && (
          <>
            <Text style={styles.label}>Rondas por partida</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={iteraciones}
              onChangeText={setIteraciones}
            />
          </>
        )}

        <Button title="Comenzar partida ▷" onPress={iniciarJuego} style={styles.startButton} />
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
    paddingTop: 8,
    paddingBottom: 20,
    alignItems: "center",
  },
  titleLeft: {
    width: "100%",
    maxWidth: 430,
    fontSize: 24,
    fontWeight: "900",
    color: colors.dark,
    marginBottom: 8,
  },
  label: {
    width: "100%",
    maxWidth: 430,
    color: colors.text,
    fontWeight: "900",
    marginTop: 8,
    marginBottom: 6,
    textTransform: "uppercase",
    fontSize: 12,
  },
  optionCard: {
    width: "100%",
    maxWidth: 430,
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
    marginVertical: 5,
    borderWidth: 1,
    borderColor: "#E1D7CF",
  },
  optionActive: { borderColor: colors.primary, backgroundColor: "#FFF6F6" },
  optionIcon: {
    backgroundColor: colors.primary,
    color: colors.text,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 25,
    marginBottom: 6,
    fontSize: 14,
  },
  optionTitle: { color: colors.dark, fontWeight: "900", fontSize: 14 },
  optionDesc: { color: colors.text, fontSize: 11, marginTop: 4 },
  modeGrid: {
    width: "100%",
    maxWidth: 430,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  modeButton: {
    width: "47%",
    backgroundColor: colors.white,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E1D7CF",
    alignItems: "center",
  },
  modeActive: { backgroundColor: colors.primaryDark },
  modeText: { color: colors.text, fontWeight: "800", fontSize: 12 },
  input: {
    width: "100%",
    maxWidth: 430,
    backgroundColor: colors.white,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#E1D7CF",
    color: colors.text,
    marginBottom: 2,
  },
  startButton: { marginTop: 16 },
});
