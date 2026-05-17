import { Stack, router, useSegments } from "expo-router";
import { useEffect } from "react";
import "react-native-reanimated";
import { useAuthStore } from "../src/store/useAuthStore";
import "./global.css";

function AuthGuard() {
  const { user, isLoading, initialize } = useAuthStore();
  const segments = useSegments();

  // Initialize session on mount
  useEffect(() => {
    initialize();
  }, []);

  useEffect(() => {
    if (isLoading) return;

    const segment = segments[0] as string;
    const inAuthGroup = segment === "login" || segment === "register";

    if (!user && !inAuthGroup) {
      // Not logged in → go to login
      router.replace("/login" as never);
    } else if (user && inAuthGroup) {
      // Logged in but on auth screen → go to app
      router.replace("/(tabs)" as never);
    }
  }, [user, isLoading, segments]);

  return null;
}

export default function RootLayout() {
  return (
    <>
      <AuthGuard />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
      </Stack>
    </>
  );
}
