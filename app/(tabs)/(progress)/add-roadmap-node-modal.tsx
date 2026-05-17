import { useProgressStore } from "@/src/store/useProgressStore";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

export default function AddRoadmapNodeModalScreen() {
  const { roadmapId, parentNodeId } = useLocalSearchParams<{
    roadmapId: string;
    parentNodeId: string;
  }>();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const route = useRouter();

  const addNodeToRoadmap = useProgressStore(
    (state: any) => state.addNodeToRoadmap,
  );

  const handleSave = () => {
    if (!title.trim() || !description.trim()) return;

    addNodeToRoadmap(roadmapId, parentNodeId, {
      title: title.trim(),
      description: description.trim(),
    });

    route.back();
  };

  const handleCancel = () => {
    route.back();
  };

  return (
    <TouchableWithoutFeedback onPress={handleCancel}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 justify-center items-center px-5"
        style={{ backgroundColor: "rgba(139, 69, 19, 0.6)" }}
      >
        <TouchableWithoutFeedback onPress={() => {}}>
          <View
            className="bg-[#F5E6C4] w-full rounded-3xl p-6 shadow-xl"
            style={{ elevation: 10 }}
          >
            {/* Header */}
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-2xl font-bold text-[#3c2f2f] flex-1 mr-4">
                Añadir Nuevo Nodo
              </Text>
              <Ionicons name="git-merge" size={28} color="#8B4513" />
            </View>

            <Text className="text-[#3c2f2f] font-medium mb-1 mt-1">
              Título del Siguiente Paso
            </Text>
            <View className="bg-white rounded-2xl border border-[#8B4513]/20 p-3 mb-4">
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Ej: Aprender React Hooks"
                className="text-base text-[#3c2f2f] placeholder-[#8B451380]"
                autoFocus
              />
            </View>

            <Text className="text-[#3c2f2f] font-medium mb-1">
              Pequeña Descripción
            </Text>
            <View className="bg-white rounded-2xl border border-[#8B4513]/20 p-3 mb-6 min-h-[80px]">
              <TextInput
                multiline
                value={description}
                onChangeText={setDescription}
                placeholder="Ej: UseState, UseEffect y Custom Hooks"
                className="flex-1 text-base text-[#3c2f2f] placeholder-[#8B451380]"
                style={{ textAlignVertical: "top" }}
              />
            </View>

            {/* Actions */}
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={handleCancel}
                className="flex-1 py-3 items-center justify-center rounded-2xl bg-[#8B4513]/10"
              >
                <Text className="text-[#8B4513] font-bold text-base">
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleSave}
                disabled={!title.trim() || !description.trim()}
                className={`flex-1 py-3 items-center justify-center rounded-2xl bg-[#8B4513] ${
                  !title.trim() || !description.trim() ? "opacity-50" : ""
                }`}
                style={{ elevation: 2 }}
              >
                <Text className="text-white font-bold text-base">Crear</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}
