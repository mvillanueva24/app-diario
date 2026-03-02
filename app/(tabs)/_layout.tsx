import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{ tabBarActiveTintColor: "#ea580c", headerShown: false }}
    >
      <Tabs.Screen
        name="(diary)"
        options={{
          title: "Diario",
          tabBarIcon: ({ color }) => (
            <Ionicons name="book" size={24} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="(progress)"
        options={{
          title: "Progreso",
          tabBarIcon: ({ color }) => (
            <Ionicons name="trending-up" size={24} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="(gallery)"
        options={{
          title: "Galería",
          tabBarIcon: ({ color }) => (
            <Ionicons name="images" size={24} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="(summary)"
        options={{
          title: "Resumen",
          tabBarIcon: ({ color }) => (
            <Ionicons name="document-text" size={24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
