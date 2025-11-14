import React, { useEffect, useState } from "react";
import { View, StyleSheet, Button, Text } from "react-native";
import { AVPlaybackStatus } from "expo-av";
import { useLocalSearchParams } from "expo-router";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import AudioService from "@/services/audio";

export default function PlayerScreen() {
  const params = useLocalSearchParams();
  const fileId = params?.fileId as string | undefined;
  const [status, setStatus] = useState<AVPlaybackStatus | null>(null);

  useEffect(() => {
    return () => {
      AudioService.unload();
    };
  }, []);

  const play = async () => {
    if (!fileId) return;
    try {
      await AudioService.playStream(fileId, (s) => setStatus(s));
    } catch (e) {
      console.warn(e);
    }
  };

  const pause = async () => {
    await AudioService.pause();
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Player</ThemedText>
      <Text>Streaming fileId: {fileId}</Text>
      <View style={styles.controls}>
        <Button title="Play" onPress={play} />
        <Button title="Pause" onPress={pause} />
      </View>
      <Text>Status: {status ? JSON.stringify(status) : "idle"}</Text>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  controls: { flexDirection: "row", gap: 8, marginTop: 12 },
});
