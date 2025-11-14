import React, { useEffect, useState } from "react";
import { StyleSheet, Button } from "react-native";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import api from "@/services/api";
import AuthService from "../../services/auth";
import { useRouter } from "expo-router";

export default function ProfileScreen() {
  const [user, setUser] = useState<{
    id?: string;
    name?: string;
    email?: string;
  } | null>(null);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/auth/user");
        setUser(res.data.user || null);
      } catch (e) {
        console.warn(e);
      }
    })();
  }, []);

  const logout = async () => {
    await AuthService.clearToken();
    router.push("/(tabs)/login");
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Profile</ThemedText>
      {user ? (
        <>
          <ThemedText>Name: {user.name}</ThemedText>
          <ThemedText>Email: {user.email}</ThemedText>
          <Button title="Logout" onPress={logout} />
        </>
      ) : (
        <ThemedText>Not logged in</ThemedText>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, padding: 16 } });
