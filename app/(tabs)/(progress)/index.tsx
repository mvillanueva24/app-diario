import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProgressScreen() {
  return (
    <SafeAreaView className="flex-1 bg-[#F5E6C4]" edges={["top"]}>
      {/* Header */}
      <View className="px-5 py-6">
        <Text className="text-3xl font-bold text-[#8B4513]">Progreso</Text>
        <Text className="text-lg text-[#8B4513]/70 mt-2">
          ¿Cómo deseas gestionar tus objetivos hoy?
        </Text>
      </View>

      <View className="flex-1 px-5 gap-6 mt-4">
        {/* Visual Roadmap Card */}
        <TouchableOpacity
          onPress={() => router.push("/(tabs)/(progress)/roadmaps")}
          className="bg-white rounded-3xl p-6 shadow-md border border-[#8B4513]/10"
          style={{
            shadowColor: "#8B4513",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 12,
            elevation: 5,
          }}
        >
          <View className="w-14 h-14 rounded-2xl bg-[#8B4513]/10 items-center justify-center mb-4">
            <Ionicons name="git-network-outline" size={32} color="#8B4513" />
          </View>
          <Text className="text-2xl font-bold text-[#3c2f2f] mb-2">
            Roadmap Visual
          </Text>
          <Text className="text-[#8B4513]/70 text-base leading-relaxed">
            Sigue un camino estructurado y visual para alcanzar tus metas paso a
            paso.
          </Text>
        </TouchableOpacity>

        {/* Custom Checklist Card */}
        <TouchableOpacity
          onPress={() => router.push("/(tabs)/(progress)/checklists")}
          className="bg-white rounded-3xl p-6 shadow-md border border-[#8B4513]/10"
          style={{
            shadowColor: "#8B4513",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 12,
            elevation: 5,
          }}
        >
          <View className="w-14 h-14 rounded-2xl bg-[#8B4513]/10 items-center justify-center mb-4">
            <Ionicons name="checkbox-outline" size={32} color="#8B4513" />
          </View>
          <Text className="text-2xl font-bold text-[#3c2f2f] mb-2">
            Checklist Propio
          </Text>
          <Text className="text-[#8B4513]/70 text-base leading-relaxed">
            Crea tu propia lista de tareas personalizadas y registra tus
            observaciones.
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
