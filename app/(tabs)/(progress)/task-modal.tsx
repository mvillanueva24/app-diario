import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { useDiaryStore } from "../../store/useDiaryStore";
import { useProgressStore } from "../../store/useProgressStore";

// Utils
const getDiaryIndexForToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  const TOTAL_PAGES = 365 * 2;
  return TOTAL_PAGES - 1; // Today is always the last page
};

export default function TaskModalScreen() {
  const { taskId, taskName, taskDescription, parentId, nodeId, type } =
    useLocalSearchParams<{
      taskId: string;
      taskName: string;
      taskDescription?: string;
      parentId: string;
      nodeId?: string;
      type: "roadmap" | "checklist" | "roadmapNodeTask";
    }>();

  const [observations, setObservations] = useState("");
  const route = useRouter();
  const { appendDailyText } = useDiaryStore();
  const toggleNodeInRoadmap = useProgressStore(
    (state: any) => state.toggleNodeInRoadmap,
  );
  const toggleTaskInChecklist = useProgressStore(
    (state: any) => state.toggleTaskInChecklist,
  );
  const toggleTaskInRoadmapNode = useProgressStore(
    (state: any) => state.toggleTaskInRoadmapNode,
  );

  const handleSave = () => {
    // 1. Guardar en el diario
    const formattedEntry = `✅ Realicé "${taskName}".\nObservaciones: ${
      observations.trim() || "Ninguna"
    }`;
    const todayIndex = getDiaryIndexForToday();
    appendDailyText(todayIndex, formattedEntry);

    // 2. Marcar la tarea como completada globalmente
    if (type === "roadmap") {
      toggleNodeInRoadmap(parentId, taskId, true);
    } else if (type === "checklist") {
      toggleTaskInChecklist(parentId, taskId, true);
    } else if (type === "roadmapNodeTask" && nodeId) {
      toggleTaskInRoadmapNode(parentId, nodeId, taskId, true);
    }

    // 3. Volver
    route.back();
  };

  const handleCancel = () => {
    route.back();
  };

  return (
    <View
      className="flex-1 justify-center items-center px-5"
      style={{ backgroundColor: "rgba(139, 69, 19, 0.4)" }}
    >
      <View
        className="bg-[#F5E6C4] w-full rounded-3xl p-6 shadow-xl"
        style={{ elevation: 10 }}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-2xl font-bold text-[#3c2f2f] flex-1 mr-4">
            ¡Meta Completada!
          </Text>
          <Ionicons name="trophy" size={28} color="#8B4513" />
        </View>

        <Text className="text-[#8B4513] text-lg font-semibold mb-1">
          {taskName}
        </Text>
        {taskDescription && (
          <Text className="text-[#8B4513]/70 mb-4">{taskDescription}</Text>
        )}

        {/* Input Area */}
        <Text className="text-[#3c2f2f] font-medium mb-2 mt-2">
          Observaciones para el diario:
        </Text>
        <View className="bg-white rounded-2xl border border-[#8B4513]/20 p-3 min-h-[100px]">
          <TextInput
            multiline
            value={observations}
            onChangeText={setObservations}
            placeholder="¿Qué aprendiste? ¿Fue difícil?..."
            className="flex-1 text-base text-[#3c2f2f] placeholder-[#8B451380]"
            style={{ textAlignVertical: "top" }}
            autoFocus
          />
        </View>

        {/* Actions */}
        <View className="flex-row mt-6 gap-3">
          <TouchableOpacity
            onPress={handleCancel}
            className="flex-1 py-3 items-center justify-center rounded-2xl bg-[#8B4513]/10"
          >
            <Text className="text-[#8B4513] font-bold text-base">Cancelar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSave}
            className="flex-1 py-3 items-center justify-center rounded-2xl bg-[#8B4513]"
            style={{ elevation: 2 }}
          >
            <Text className="text-white font-bold text-base">Guardar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
