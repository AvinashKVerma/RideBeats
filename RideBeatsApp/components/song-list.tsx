import React, { useEffect, useState } from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import api from "@/services/api";
import { useRouter } from "expo-router";

type Song = { _id?: string; id?: string; title?: string; fileId?: string };

export default function SongList() {
  const [songs, setSongs] = useState<Song[]>([]);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/music/all");
        setSongs(res.data || []);
      } catch (e) {
        console.warn(e);
      }
    })();
  }, []);

  return (
    <View>
      {songs.map((item) => (
        <TouchableOpacity
          key={item._id || item.id || item.fileId || String(item)}
          style={styles.row}
          onPress={() =>
            router.push({
              pathname: "/(tabs)/player",
              params: { fileId: item.fileId || item._id || item.id } as any,
            })
          }
        >
          <Text style={styles.title}>
            {item.title || item.fileId || "Untitled"}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { padding: 12 },
  title: { fontSize: 16 },
});
