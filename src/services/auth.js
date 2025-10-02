// src/services/auth.js
import React, { createContext, useContext, useEffect, useState } from "react";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import config from "../config";

WebBrowser.maybeCompleteAuthSession();

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // 👈 start as undefined (loading)

  // Google auth
  const [request, response, promptAsync] = Google.useAuthRequest({
    expoClientId: config.GOOGLE_EXPO_CLIENT_ID,
    iosClientId: config.GOOGLE_IOS_CLIENT_ID,
    androidClientId: config.GOOGLE_ANDROID_CLIENT_ID,
    webClientId: config.GOOGLE_WEB_CLIENT_ID,
  });

  useEffect(() => {
    const fetchUserInfo = async () => {
      if (response?.type === "success" && response.authentication) {
        try {
          const userInfoRes = await fetch(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            {
              headers: {
                Authorization: `Bearer ${response.authentication.accessToken}`,
              },
            }
          );
          const profile = await userInfoRes.json();
          setUser({
            id: profile.sub,
            name: profile.name,
            email: profile.email,
            picture: profile.picture,
            token: response.authentication.accessToken,
          });
        } catch (e) {
          console.warn("Failed to fetch user info", e);
          setUser(null); // fallback
        }
      } else if (response?.type === "error") {
        setUser(null);
      }
    };
    fetchUserInfo();
  }, [response]);

  const signInWithGoogle = async () => {
    try {
      await promptAsync({ useProxy: true, showInRecents: true });
    } catch (e) {
      console.warn("Google sign-in error", e);
    }
  };

  const signOut = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, signInWithGoogle, signOut, request }}>
      {children}
    </AuthContext.Provider>
  );
}