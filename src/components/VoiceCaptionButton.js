import React, { useState, useRef } from "react";
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { startListening } from "../services/speech";
import { useTheme } from "../App"; // ✅ use global theme

export default function VoiceCaptionButton({ onResult, onError }) {
  const [listening, setListening] = useState(false);
  const stopRef = useRef(null);
  const { isDark } = useTheme();

  const handlePress = async () => {
    setListening(true);
    try {
      stopRef.current = startListening({
        onResult: (text) => {
          setListening(false);
          onResult && onResult(text);
        },
        onError: (err) => {
          setListening(false);
          onError && onError(err);
        },
      });
    } catch (e) {
      setListening(false);
      onError && onError(e);
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={[
        styles.button,
        { backgroundColor: isDark ? "#333" : "#eee" },
      ]}
    >
      {listening ? (
        <ActivityIndicator color={isDark ? "#fff" : "#000"} />
      ) : (
        <Text style={{ color: isDark ? "#fff" : "#000" }}>
          🎤 Add by Voice
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
});
