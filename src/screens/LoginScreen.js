
import React from "react";
import { View, Text, Button, Image, StyleSheet } from "react-native";
import { useAuth } from "../services/auth";
import { useTheme } from "../App"; // ✅ global theme

export default function LoginScreen() {
  const { user, promptAsync } = useAuth();
  const { isDark } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? "#121212" : "#f9f9f9" },
      ]}
    >
      <Image
        source={require("../assets/placeholder.png")} // replace with your logo if available
        style={styles.logo}
      />

      {user ? (
        <Text style={[styles.text, { color: isDark ? "#fff" : "#000" }]}>
          ✅ Welcome, you’re logged in!
        </Text>
      ) : (
        <>
          <Text style={[styles.text, { color: isDark ? "#fff" : "#000" }]}>
            Welcome to Pixel Pulse
          </Text>
          <Button
            title="Login with Google"
            onPress={() => promptAsync()}
            color={isDark ? "#bbb" : "#333"}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 20,
    borderRadius: 60,
  },
  text: {
    fontSize: 18,
    marginBottom: 16,
    textAlign: "center",
  },
});
