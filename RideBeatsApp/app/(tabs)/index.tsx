import { Image } from "expo-image";
import { StyleSheet, View, TouchableOpacity, FlatList } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import api from "@/services/api";
import AudioService from "@/services/audio";
import { useState, useEffect } from "react";

type Song = { _id?: string; title?: string; artist?: string; fileId?: string };

export default function HomeScreen() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [current, setCurrent] = useState<Song | null>(null);
  const [status, setStatus] = useState<any>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/music/all");
        setSongs(res.data || []);
        if ((res.data || []).length > 0) setCurrent(res.data[0]);
      } catch (err) {
        console.warn(err);
      }
    })();

    return () => {
      AudioService.unload();
    };
  }, []);

  const play = async (song?: Song) => {
    try {
      const s = song || current;
      if (!s) return;
      setCurrent(s);
      await AudioService.playStream(s.fileId || s._id || "", (st) =>
        setStatus(st)
      );
    } catch (err) {
      console.warn(err);
    }
  };

  const pause = async () => {
    await AudioService.pause();
  };

  const next = () => {
    if (!current || songs.length === 0) return;
    const idx = songs.findIndex(
      (x) => x.fileId === current.fileId || x._id === current._id
    );
    const nextIdx = (idx + 1) % songs.length;
    play(songs[nextIdx]);
  };

  const prev = () => {
    if (!current || songs.length === 0) return;
    const idx = songs.findIndex(
      (x) => x.fileId === current.fileId || x._id === current._id
    );
    const prevIdx = (idx - 1 + songs.length) % songs.length;
    play(songs[prevIdx]);
  };

  const formatTime = (ms?: number) => {
    if (!ms || ms <= 0) return "0:00";
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title">RideBeats</ThemedText>
      </View>

      <View style={styles.playerCard}>
        <Image
          source={require("@/assets/images/icon.png")}
          style={styles.artwork}
        />
        <ThemedText type="title">
          {current?.title || "No track selected"}
        </ThemedText>
        <ThemedText type="subtitle">
          {current?.artist || "Unknown artist"}
        </ThemedText>

        <View style={styles.controls}>
          <TouchableOpacity onPress={prev} style={styles.controlButton}>
            <ThemedText>{"<<"}</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => play()} style={styles.controlButton}>
            <ThemedText>{"Play"}</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity onPress={pause} style={styles.controlButton}>
            <ThemedText>{"Pause"}</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity onPress={next} style={styles.controlButton}>
            <ThemedText>{">>"}</ThemedText>
          </TouchableOpacity>
        </View>

        <View style={styles.progressRow}>
          <ThemedText>{formatTime(status?.positionMillis)}</ThemedText>
          <ThemedText>{formatTime(status?.durationMillis)}</ThemedText>
        </View>
      </View>

      <View style={styles.listContainer}>
        <ThemedText type="subtitle">Up Next</ThemedText>
        <FlatList
          data={songs}
          keyExtractor={(i) => i._id || i.fileId || JSON.stringify(i)}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.row} onPress={() => play(item)}>
              <ThemedText>{item.title || item.fileId}</ThemedText>
            </TouchableOpacity>
          )}
        />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { alignItems: "center", marginBottom: 12 },
  playerCard: { alignItems: "center", padding: 16, marginBottom: 12 },
  artwork: { width: 220, height: 220, borderRadius: 8, marginBottom: 12 },
  controls: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
    alignItems: "center",
  },
  controlButton: { padding: 8, marginHorizontal: 8 },
  progressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 24,
    marginTop: 8,
  },
  listContainer: { flex: 1, marginTop: 8 },
  row: { padding: 12, borderBottomWidth: 1, borderBottomColor: "#eee" },
});
