import { useThrottledNavigation } from "@/src/hooks/useThrottledNavigation";
import { CustomTask, useProgressStore } from "@/src/store/useProgressStore";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EditItemModal } from "@/src/components/EditItemModal";

export default function ChecklistDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  // Extract from store
  const checklists = useProgressStore((state) => state.checklists);
  const addTaskToChecklist = useProgressStore(
    (state) => state.addTaskToChecklist,
  );
  const toggleTaskInChecklist = useProgressStore(
    (state) => state.toggleTaskInChecklist,
  );
  const editTaskInChecklist = useProgressStore(
    (state) => state.editTaskInChecklist,
  );
  const deleteTaskFromChecklist = useProgressStore(
    (state) => state.deleteTaskFromChecklist,
  );

  const currentChecklist = checklists.find((c) => c.id === id);
  const tasks = currentChecklist?.tasks || [];

  const [newTaskName, setNewTaskName] = useState("");
  const [editingItem, setEditingItem] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const route = useRouter();
  const throttle = useThrottledNavigation();

  if (!currentChecklist) {
    return (
      <SafeAreaView className="flex-1 bg-[#F5E6C4] items-center justify-center">
        <Text className="text-xl text-[#8B4513]">Checklist no encontrada</Text>
        <TouchableOpacity
          onPress={() => route.back()}
          className="mt-4 p-3 px-6 bg-[#8B4513]/10 rounded-xl"
        >
          <Text className="text-[#8B4513] font-bold">Volver</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const addTask = () => {
    if (!newTaskName.trim()) return;
    addTaskToChecklist(id, newTaskName.trim());
    setNewTaskName("");
  };

  const toggleTask = (task: CustomTask) => {
    if (task.completed) {
      toggleTaskInChecklist(id, task.id, false);
    } else {
      throttle(() =>
        route.push({
          pathname: "/(tabs)/(progress)/task-modal",
          params: {
            taskId: task.id,
            taskName: task.name,
            parentId: id,
            type: "checklist",
          },
        }),
      );
    }
  };

  const handleLongPress = (task: CustomTask) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Opciones de Tarea", `¿Qué deseas hacer con "${task.name}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Editar Tarea",
        onPress: () => setEditingItem({ id: task.id, name: task.name }),
      },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => {
          Alert.alert(
            "Eliminar Tarea",
            "¿Estás seguro de que deseas eliminar esta tarea?",
            [
              { text: "Cancelar", style: "cancel" },
              {
                text: "Eliminar",
                style: "destructive",
                onPress: () => deleteTaskFromChecklist(id, task.id),
              },
            ],
          );
        },
      },
    ]);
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
        onLongPress={() => handleLongPress(item)}
        delayLongPress={250}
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
        <TouchableOpacity
          onPress={() => route.back()}
          className="p-2 -ml-2 rounded-full"
        >
          <Ionicons name="arrow-back" size={28} color="#8B4513" />
        </TouchableOpacity>
        <Text className="text-2xl font-bold text-[#8B4513] ml-2">
          {currentChecklist.name}
        </Text>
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
              placeholder="Añadir nueva tarea..."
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
                Aún no hay tareas en {"\n"}"{currentChecklist.name}".
              </Text>
            </View>
          }
        />
      </KeyboardAvoidingView>

      {/* Modal de Edición */}
      <EditItemModal
        visible={!!editingItem}
        onClose={() => setEditingItem(null)}
        onSave={(newName) => {
          if (editingItem) editTaskInChecklist(id, editingItem.id, newName);
        }}
        initialValue={editingItem?.name || ""}
        title="Editar Tarea"
        placeholder="Nuevo nombre de tarea..."
      />
    </SafeAreaView>
  );
}
