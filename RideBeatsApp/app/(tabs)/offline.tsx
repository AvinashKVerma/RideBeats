import React, { useEffect, useState } from "react";
import { StyleSheet, FlatList, Text } from "react-native";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import * as FileSystem from "expo-file-system";

export default function OfflineScreen() {
  const [files, setFiles] = useState<string[]>([]);

  useEffect(() => {
    (async () => {
      const dir = (FileSystem as any).documentDirectory + "ridebeats_offline/";
      try {
        const res = await FileSystem.readDirectoryAsync(dir);
        setFiles(res);
      } catch (err) {
        console.warn(err);
        setFiles([]);
      }
    })();
  }, []);

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Offline</ThemedText>
      <FlatList
        data={files}
        keyExtractor={(i) => i}
        renderItem={({ item }) => <Text>{item}</Text>}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, padding: 16 } });
