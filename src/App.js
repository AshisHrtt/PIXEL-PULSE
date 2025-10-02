

import React, { useState, createContext, useContext } from "react";
import { Button, View, StatusBar, StyleSheet } from "react-native";
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "./services/auth";
import RootNavigator from "./navigation";

// ---- THEME CONTEXT ----
const ThemeContext = createContext();
export function useTheme() {
  return useContext(ThemeContext);
}

export default function App() {
  const [isDark, setIsDark] = useState(false);

  const theme = {
    isDark,
    toggleTheme: () => setIsDark((prev) => !prev),
  };

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ThemeContext.Provider value={theme}>
          <StatusBar
            barStyle={isDark ? "light-content" : "dark-content"}
            backgroundColor={isDark ? "#000" : "#fff"}
          />

          {/* Toggle button */}
          <View style={styles.toggle}>
            <Button
              title={isDark ? "Switch to Light" : "Switch to Dark"}
              onPress={theme.toggleTheme}
              color={isDark ? "#aaa" : "#333"}
            />
          </View>

          {/* Navigation with theme */}
          <NavigationContainer theme={isDark ? DarkTheme : DefaultTheme}>
            <RootNavigator />
          </NavigationContainer>
        </ThemeContext.Provider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  toggle: {
    padding: 8,
    alignItems: "center",
    backgroundColor: "transparent",
  },
});
