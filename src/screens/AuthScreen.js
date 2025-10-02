// src/screens/AuthScreen.js
import React, { useEffect } from "react";
import { View, Text, Button, Image, StyleSheet } from "react-native";
import { useAuth } from "../services/auth";
import { useTheme } from "../App"; // 👈 from your App.js

export default function AuthScreen({ navigation }) {
  const { user, signInWithGoogle } = useAuth();
  const { isDark } = useTheme();

  // Redirect if logged in
  useEffect(() => {
    if (user) {
      navigation.replace("Gallery");
    }
  }, [user]);

  if (!user) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: isDark ? "#121212" : "#f9f9f9" },
        ]}
      >
        <Image
          source={require("../assets/placeholder.png")} // ✅ put your logo here
          style={styles.logo}
        />
        <Text
          style={[styles.title, { color: isDark ? "#fff" : "#000" }]}
        >
          Welcome to Pixel Pulse
        </Text>
        <Button
          title="Sign in with Google"
          onPress={signInWithGoogle}
          color={isDark ? "#bbb" : "#333"}
        />
      </View>
    );
  }

  // If user exists, RootNavigator will redirect → no UI needed here
  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 20,
    borderRadius: 60,
  },
  title: {
    fontSize: 18,
    marginBottom: 16,
    textAlign: "center",
  },
});