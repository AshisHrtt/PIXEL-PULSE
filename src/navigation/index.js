// src/navigation/index.js
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "../services/auth";

// Screens
import AuthScreen from "../screens/AuthScreen";
import LoginScreen from "../screens/LoginScreen";
import GalleryScreen from "../screens/GalleryScreen";
import ImageViewScreen from "../screens/ImageViewScreen";
import SettingsScreen from "../screens/SettingsScreen";
import { View, ActivityIndicator } from "react-native";

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { user } = useAuth();

  // temporary loading state while AuthProvider checks Google response
  if (user === undefined) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#666" />
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={user ? "Gallery" : "Auth"} // 👈 ensures correct start screen
      screenOptions={{ headerBackTitleVisible: false }}
    >
      {user ? (
        // Main app flow
        <>
          <Stack.Screen
            name="Gallery"
            component={GalleryScreen}
            options={{ title: "Gallery" }}
          />
          <Stack.Screen
            name="Image"
            component={ImageViewScreen}
            options={{ title: "Image" }}
          />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{ title: "Settings" }}
          />
        </>
      ) : (
        // Auth flow
        <>
          <Stack.Screen
            name="Auth"
            component={AuthScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ title: "Login" }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}