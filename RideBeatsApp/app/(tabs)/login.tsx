import React, { useEffect } from "react";
import { Button, StyleSheet, Text, Linking } from "react-native";
import Constants from "expo-constants";
import AuthService from "../../services/auth";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

const BACKEND =
  Constants.manifest?.extra?.apiBase?.replace("/api/v1", "") ||
  "http://10.0.2.2:5000";
const APP_SCHEME = `${Constants.expoConfig?.scheme ?? "ridebeatsapp"}://auth`;

export default function LoginScreen() {
  useEffect(() => {
    const subscription = Linking.addEventListener("url", ({ url }) => {
      (async () => {
        try {
          const tokenMatch = url.match(/[?&]token=([^&]+)/);
          if (tokenMatch) {
            const token = decodeURIComponent(tokenMatch[1]);
            await AuthService.setToken(token);
            alert("Logged in");
          }
        } catch (e) {
          console.warn(e);
        }
      })();
    });

    // handle initial if opened via link
    (async () => {
      const initial = await Linking.getInitialURL();
      if (initial) {
        const tokenMatch = initial.match(/[?&]token=([^&]+)/);
        if (tokenMatch) {
          await AuthService.setToken(decodeURIComponent(tokenMatch[1]));
          alert("Logged in");
        }
      }
    })();

    return () => subscription.remove();
  }, []);

  const startLogin = async () => {
    const redirect = encodeURIComponent(APP_SCHEME);
    const url = `${BACKEND}/auth/google?redirect_uri=${redirect}`;
    // open in browser which will redirect back to app scheme
    await Linking.openURL(url);
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Login</ThemedText>
      <Button title="Sign in with Google" onPress={startLogin} />
      <Text>
        After signing in you will be redirected back to the app and a token will
        be stored.
      </Text>
    </ThemedView>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, padding: 16 } });
