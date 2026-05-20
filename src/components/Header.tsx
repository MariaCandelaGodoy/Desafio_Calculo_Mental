import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import colors from "../constants/colors";

type Props = {
  showBack?: boolean;
  showSettings?: boolean;
};

export default function Header({ showBack = false, showSettings = true }: Props) {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => (showBack ? router.back() : undefined)} activeOpacity={0.8}>
        <Text style={styles.headerBtn}>{showBack ? "←" : ""}</Text>
      </TouchableOpacity>

      <Text style={styles.logo}>GodoyMath</Text>

      <TouchableOpacity onPress={() => showSettings && router.push("/configuracion")} activeOpacity={0.8}>
        <Text style={styles.headerBtn}>{showSettings ? "⚙" : ""}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: "100%",
    maxWidth: 430,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingTop: 6,
  },
  logo: {
    color: colors.text,
    fontSize: 34,
    fontWeight: "900",
  },
  headerBtn: {
    color: colors.primaryDark,
    fontSize: 30,
    fontWeight: "900",
    width: 45,
    textAlign: "center",
  },
});
