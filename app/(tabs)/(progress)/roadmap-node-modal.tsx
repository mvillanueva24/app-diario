import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CustomTask, useProgressStore } from "../../store/useProgressStore";

export default function RoadmapNodeModalScreen() {
  const { roadmapId, nodeId } = useLocalSearchParams<{
    roadmapId: string;
    nodeId: string;
  }>();

  // Extract from store
  const roadmaps = useProgressStore((state: any) => state.roadmaps);
  const addTaskToRoadmapNode = useProgressStore(
    (state: any) => state.addTaskToRoadmapNode,
  );
  const toggleTaskInRoadmapNode = useProgressStore(
    (state: any) => state.toggleTaskInRoadmapNode,
  );

  const currentRoadmap = roadmaps.find((r: any) => r.id === roadmapId);
  const currentNode = currentRoadmap?.nodes.find((n: any) => n.id === nodeId);
  const tasks = currentNode?.checklist || [];

  const [newTaskName, setNewTaskName] = useState("");
  const route = useRouter();

  if (!currentNode) {
    return (
      <SafeAreaView className="flex-1 bg-[#F5E6C4] items-center justify-center">
        <Text className="text-xl text-[#8B4513]">Nodo no encontrado</Text>
        <TouchableOpacity
          onPress={() => route.back()}
          className="mt-4 p-3 px-6 bg-[#8B4513]/10 rounded-xl"
        >
          <Text className="text-[#8B4513] font-bold">Cerrar</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const addTask = () => {
    if (!newTaskName.trim()) return;
    addTaskToRoadmapNode(roadmapId, nodeId, newTaskName.trim());
    setNewTaskName("");
  };

  const toggleTask = (task: CustomTask) => {
    if (task.completed) {
      toggleTaskInRoadmapNode(roadmapId, nodeId, task.id, false);
    } else {
      route.push({
        pathname: "/(tabs)/(progress)/task-modal",
        params: {
          taskId: task.id,
          taskName: task.name,
          parentId: roadmapId, // Roadmap is the parent for observation purposes
          nodeId: nodeId, // We also need the nodeId to locate it
          type: "roadmapNodeTask",
        },
      });
    }
  };

  const renderTask = ({ item }: { item: CustomTask }) => (
    <View
      className={`flex-row items-center justify-between p-4 mb-3 rounded-2xl border ${
        item.completed
          ? "bg-[#8B4513]/10 border-transparent opacity-70"
          : "bg-white border-[#8B4513]/20 shadow-sm"
      }`}
    >
      <TouchableOpacity
        onPress={() => toggleTask(item)}
        className="flex-row items-center gap-3 flex-1"
      >
        <Ionicons
          name={item.completed ? "checkmark-circle" : "ellipse-outline"}
          size={28}
          color={item.completed ? "#8B4513" : "#8B451380"}
        />
        <Text
          className={`text-lg flex-1 ${
            item.completed
              ? "text-[#8B4513] line-through"
              : "text-[#3c2f2f] font-medium"
          }`}
        >
          {item.name}
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-[#F5E6C4]" edges={["top", "bottom"]}>
      {/* Header */}
      <View className="flex-row items-center px-5 py-4 border-b border-[#8B4513]/20">
        <Text className="text-2xl font-bold text-[#8B4513] flex-1 mr-4">
          {currentNode.title}
        </Text>
        <TouchableOpacity
          onPress={() => route.back()}
          className="p-2 rounded-full bg-[#8B4513]/10"
        >
          <Ionicons name="close" size={24} color="#8B4513" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 px-5 pt-4"
      >
        {/* Input Add Task */}
        <View className="flex-row items-center mb-6">
          <View className="flex-1 bg-white flex-row items-center px-4 py-3 rounded-2xl border border-[#8B4513]/30 shadow-sm">
            <Ionicons name="add-circle-outline" size={24} color="#8B4513" />
            <TextInput
              value={newTaskName}
              onChangeText={setNewTaskName}
              placeholder="Añadir nueva tarea al nodo..."
              className="flex-1 ml-2 text-base text-[#3c2f2f] placeholder-[#8B451380]"
              onSubmitEditing={addTask}
            />
          </View>
          <TouchableOpacity
            onPress={addTask}
            className="ml-3 bg-[#8B4513] p-3 rounded-2xl"
          >
            <Ionicons name="send" size={24} color="white" />
          </TouchableOpacity>
        </View>

        {/* List */}
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          renderItem={renderTask}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="items-center justify-center mt-10">
              <Ionicons
                name="list-circle-outline"
                size={64}
                color="#8B451340"
              />
              <Text className="text-[#8B4513]/60 text-lg mt-2 font-medium text-center">
                Aún no hay tareas en {"\n"}"{currentNode.title}".
              </Text>
            </View>
          }
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
