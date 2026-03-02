import { Stack } from "expo-router/stack";

export default function DiaryLayout() {
  return (
    <Stack
      screenOptions={{
        // headerLargeTitle: true,
        // headerTransparent: true,
        // headerShadowVisible: false,
        // headerLargeTitleShadowVisible: false,
        // headerLargeStyle: { backgroundColor: "transparent" },
        // headerTitleStyle: { color: PlatformColor("label") },
        // headerBlurEffect: "none",
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: "Diario" }} />
    </Stack>
  );
}
