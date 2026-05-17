import { useThrottledNavigation } from "@/src/hooks/useThrottledNavigation";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProgressScreen() {
  const throttle = useThrottledNavigation();
  return (
    <SafeAreaView className="flex-1 bg-[#F5E6C4]" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 py-4 border-b border-[#8B4513]/20 bg-[#F5E6C4] z-10">
        <Text className="text-2xl font-extrabold text-[#8B4513]">Progreso</Text>
      </View>

      <View className="flex-1 px-5 pt-6 gap-6">
        <Text className="text-lg text-[#8B4513]/70 font-medium -mb-2">
          ¿Cómo deseas gestionar tus objetivos hoy?
        </Text>

        {/* Visual Roadmap Card */}
        <TouchableOpacity
          onPress={() =>
            throttle(() => router.push("/(tabs)/(progress)/roadmaps"))
          }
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
          onPress={() =>
            throttle(() => router.push("/(tabs)/(progress)/checklists"))
          }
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

        {/* Errors Log Card */}
        <TouchableOpacity
          onPress={() =>
            throttle(() => router.push("/(tabs)/(progress)/errors"))
          }
          className="bg-white rounded-3xl p-6 shadow-md border border-red-900/10"
          style={{
            shadowColor: "#8B4513",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 12,
            elevation: 5,
          }}
        >
          <View className="w-14 h-14 rounded-2xl bg-[#8B4513]/10 items-center justify-center mb-4">
            <Ionicons name="warning-outline" size={32} color="#8B4513" />
          </View>
          <Text className="text-2xl font-bold text-[#3c2f2f] mb-2">
            Registro de Errores
          </Text>
          <Text className="text-[#8B4513]/70 text-base leading-relaxed">
            Anota los errores que hayas cometido y qué valiosa lección
            aprendiste de ellos.
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
