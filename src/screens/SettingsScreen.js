
import React, { useState } from "react";
import { View, Text, Switch, StyleSheet } from "react-native";
import { useTheme } from "../App"; // ✅ using ThemeContext

export default function SettingsScreen() {
  const { isDark, toggleTheme } = useTheme(); // ✅ get dark/light + toggle
  const [sync, setSync] = useState(false);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? "#121212" : "#f9f9f9" },
      ]}
    >
      {/* Dark mode toggle */}
      <View style={styles.row}>
        <Text style={[styles.label, { color: isDark ? "#fff" : "#000" }]}>
          Dark Mode
        </Text>
        <Switch value={isDark} onValueChange={toggleTheme} />
      </View>

      {/* Sync toggle */}
      <View style={styles.row}>
        <Text style={[styles.label, { color: isDark ? "#fff" : "#000" }]}>
          Sync to Cloud (Firebase)
        </Text>
        <Switch value={sync} onValueChange={setSync} />
      </View>

      {/* Notes */}
      <View style={styles.notes}>
        <Text style={[styles.noteTitle, { color: isDark ? "#fff" : "#000" }]}>
          Notes:
        </Text>
        <Text style={[styles.note, { color: isDark ? "#bbb" : "#555" }]}>
          - Dark mode toggle now overrides app theme globally.
        </Text>
        <Text style={[styles.note, { color: isDark ? "#bbb" : "#555" }]}>
          - Sync toggle is placeholder for Firebase integration.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderColor: "#aaa",
  },
  label: {
    fontSize: 16,
  },
  notes: {
    marginTop: 20,
  },
  noteTitle: {
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 6,
  },
  note: {
    fontSize: 13,
    marginBottom: 4,
  },
});

