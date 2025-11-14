import React, { useState } from "react";
import { Button, Text, StyleSheet } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import api from "@/services/api";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

export default function UploadScreen() {
  const [status, setStatus] = useState("");

  const pickAndUpload = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: "*/*" });
    const result: any = res;
    if (result.type === "success") {
      const fileUri = result.uri;
      const form = new FormData();
      form.append("file", {
        uri: fileUri,
        name: result.name || "file",
        type: result.mimeType || "application/octet-stream",
      } as any);
      setStatus("Uploading...");
      try {
        await api.post("/music/upload", form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setStatus("Uploaded");
      } catch (err) {
        console.warn(err);
        setStatus("Upload failed");
      }
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Upload</ThemedText>
      <Button title="Pick & Upload" onPress={pickAndUpload} />
      <Text>{status}</Text>
    </ThemedView>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, padding: 16 } });
