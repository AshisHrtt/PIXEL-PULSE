
import React, { useEffect, useState } from "react";
import {
  View,
  Image,
  TextInput,
  Button,
  Text,
  Platform,
  StyleSheet,
} from "react-native";
import mediaStore from "../services/mediastore";
import VoiceCaptionButton from "../components/VoiceCaptionButton";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system";
import { useTheme } from "../App"; // ✅ use global theme

export default function ImageViewScreen({ route, navigation }) {
  const { id } = route.params;
  const [item, setItem] = useState(null);
  const [caption, setCaption] = useState("");
  const [webBlobUri, setWebBlobUri] = useState(null);
  const { isDark } = useTheme(); // ✅ dark/light theme state

  useEffect(() => {
    (async () => {
      const meta = await mediaStore.getById(id);
      setItem(meta);
      setCaption(meta?.caption || "");
      if (Platform.OS === "web" && meta?.uri) {
        const objUrl = await mediaStore.readWebImageBlobUri(meta.uri);
        setWebBlobUri(objUrl);
      }
    })();
  }, [id]);

  if (!item)
    return (
      <View style={[styles.container, { backgroundColor: isDark ? "#000" : "#fff" }]}>
        <Text style={{ color: isDark ? "#fff" : "#000" }}>Loading…</Text>
      </View>
    );

  const saveCaption = async () => {
    await mediaStore.updateCaption(item.id, caption);
    alert("Caption saved");
  };

  const handleVoiceResult = (text) => {
    setCaption((prev) => (prev ? prev + " " + text : text));
  };

  const share = async () => {
    try {
      if (Platform.OS === "web") {
        const url = webBlobUri || item.uri;
        if (navigator.share) {
          await navigator.share({ text: caption, url });
        } else {
          alert("Web share not available. Right-click the image to download.");
        }
      } else {
        const uri = item.uri;
        const can = await Sharing.isAvailableAsync();
        if (can) {
          await Sharing.shareAsync(uri, {
            dialogTitle: "Share image",
            mimeType: "image/jpeg",
          });
        } else {
          const { Share } = require("react-native");
          await Share.share({ message: caption, url: uri });
        }
      }
    } catch (e) {
      console.warn("Share failed", e);
    }
  };

  const displayUri =
    Platform.OS === "web" ? webBlobUri || item.uri : item.uri;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? "#121212" : "#fafafa" },
      ]}
    >
      <Image source={{ uri: displayUri }} style={styles.image} />
      <Text
        style={[
          styles.captionLabel,
          { color: isDark ? "#fff" : "#000" },
        ]}
      >
        Caption:
      </Text>
      <TextInput
        value={caption}
        onChangeText={setCaption}
        placeholder="Add a caption..."
        placeholderTextColor={isDark ? "#888" : "#999"}
        style={[
          styles.input,
          {
            backgroundColor: isDark ? "#1e1e1e" : "#fff",
            color: isDark ? "#fff" : "#000",
            borderColor: isDark ? "#444" : "#ddd",
          },
        ]}
      />
      <View style={styles.actions}>
        <VoiceCaptionButton
          onResult={handleVoiceResult}
          onError={(e) => alert("Voice error: " + String(e))}
        />
        <Button title="Save" onPress={saveCaption} />
        <Button title="Share" onPress={share} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12,
  },
  image: {
    width: "100%",
    height: 400,
    borderRadius: 8,
    marginBottom: 10,
  },
  captionLabel: {
    fontSize: 16,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    padding: 8,
    borderRadius: 6,
    marginBottom: 12,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
