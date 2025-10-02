
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Button,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "../services/auth";
import mediaStore from "../services/mediastore";
import { useTheme } from "../App"; // ✅ use our ThemeContext

export default function GalleryScreen({ navigation }) {
  const { user, signOut } = useAuth();
  const { isDark } = useTheme(); // ✅ get dark/light state
  const [items, setItems] = useState([]);

  useEffect(() => {
    (async () => {
      await loadAll();
    })();
  }, []);

  const loadAll = async () => {
    const list = await mediaStore.getAll();
    setItems(list || []);
  };

  const pickImage = async () => {
    const { status } =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted")
      return alert("Permission required to access photos");
    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.8,
      base64: false,
    });
    if (!result.cancelled) {
      const saved = await mediaStore.saveImage(result.uri);
      setItems((prev) => [saved, ...prev]);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") return alert("Camera permission required");
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      base64: false,
    });
    if (!result.cancelled) {
      const saved = await mediaStore.saveImage(result.uri);
      setItems((prev) => [saved, ...prev]);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? "#121212" : "#f9f9f9" },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        {user?.picture && (
          <Image
            source={{ uri: user.picture }}
            style={styles.avatar}
          />
        )}
        <Text style={[styles.greeting, { color: isDark ? "#fff" : "#000" }]}>
          Hello, {user?.name}
        </Text>
        <View style={{ flex: 1 }} />
        <Button
          title="Sign out"
          onPress={() => {
            signOut();
            navigation.replace("Auth");
          }}
          color={isDark ? "#aaa" : "#333"}
        />
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <Button title="Upload" onPress={pickImage} />
        <Button title="Camera" onPress={takePhoto} />
        <Button
          title="Settings"
          onPress={() => navigation.navigate("Settings")}
        />
      </View>

      {/* Gallery Grid */}
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        numColumns={3}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.item}
            onPress={() => navigation.navigate("Image", { id: item.id })}
          >
            <Image
              source={{ uri: item.uri }}
              style={styles.image}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.caption,
                { color: isDark ? "#ddd" : "#333" },
              ]}
            >
              {item.caption || "—"}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 10,
  },
  greeting: {
    fontSize: 16,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 12,
  },
  item: {
    flex: 1,
    margin: 4,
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

