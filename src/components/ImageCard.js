
import React from "react";
import { Image, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme } from "../App"; // ✅ use global theme

export default function ImageCard({ item, onPress, webUri }) {
  const { isDark } = useTheme();
  const uri = item.uri || webUri;

  return (
    <TouchableOpacity
      onPress={() => onPress(item)}
      style={styles.card}
    >
      <Image source={{ uri }} style={styles.image} />
      <Text
        numberOfLines={1}
        style={[styles.caption, { color: isDark ? "#ddd" : "#333" }]}
      >
        {item.caption || "—"}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 6,
  },
  image: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 8,
  },
  caption: {
    marginTop: 4,
    fontSize: 12,
  },
});
