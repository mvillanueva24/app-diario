import { useThrottledNavigation } from "@/src/hooks/useThrottledNavigation";
import { useProgressStore } from "@/src/store/useProgressStore";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EditItemModal } from "@/src/components/EditItemModal";

export default function RoadmapsListScreen() {
  const roadmaps = useProgressStore((state) => state.roadmaps);
  const createRoadmap = useProgressStore((state) => state.createRoadmap);
  const editRoadmap = useProgressStore((state) => state.editRoadmap);
  const deleteRoadmap = useProgressStore((state) => state.deleteRoadmap);
  const throttle = useThrottledNavigation();

  const [modalVisible, setModalVisible] = useState(false);
  const [newRoadmapName, setNewRoadmapName] = useState("");

  const [editingItem, setEditingItem] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const handleLongPress = (id: string, name: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Opciones del Roadmap", `¿Qué deseas hacer con "${name}"?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Editar Nombre", onPress: () => setEditingItem({ id, name }) },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => {
          Alert.alert(
            "Eliminar Roadmap",
            "¿Estás seguro? Esta acción eliminará el roadmap y todos sus nodos.",
            [
              { text: "Cancelar", style: "cancel" },
              {
                text: "Eliminar",
                style: "destructive",
                onPress: () => deleteRoadmap(id),
              },
            ],
          );
        },
      },
    ]);
  };

  const handleCreate = async () => {
    if (!newRoadmapName.trim()) return;
    const newId = await createRoadmap(newRoadmapName.trim());
    setModalVisible(false);
    setNewRoadmapName("");
    if (newId) {
      // Navigate straight to the new roadmap dynamically
      throttle(() => router.push(`/roadmap/${newId}`));
    }
  };

  const renderRoadmapItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      onPress={() => throttle(() => router.push(`/roadmap/${item.id}`))}
      onLongPress={() => handleLongPress(item.id, item.name)}
      delayLongPress={250}
      className="bg-white rounded-3xl p-5 mb-4 shadow-sm border border-[#8B4513]/10 flex-row items-center justify-between"
    >
      <View className="flex-row items-center gap-4 flex-1">
        <View className="w-12 h-12 rounded-2xl bg-[#8B4513]/10 items-center justify-center">
          <Ionicons name="git-network-outline" size={24} color="#8B4513" />
        </View>
        <View className="flex-1">
          <Text className="text-xl font-bold text-[#3c2f2f] mb-1">
            {item.name}
          </Text>
          <Text className="text-[#8B4513]/70 text-sm">
            {item.nodes?.length || 0} nodos
          </Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={24} color="#8B4513" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-[#F5E6C4]" edges={["top"]}>
      {/* Header Fijo */}
      <View className="flex-row items-center px-5 py-4 border-b border-[#8B4513]/20 bg-[#F5E6C4] z-10">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 -ml-2 rounded-full"
        >
          <Ionicons name="arrow-back" size={28} color="#8B4513" />
        </TouchableOpacity>
        <Text className="text-2xl font-bold text-[#8B4513] ml-2">
          Mis Roadmaps
        </Text>
      </View>

      <View className="flex-1 px-5 pt-4">
        {/* Placeholder: AI Input */}
        <View className="bg-white/80 rounded-2xl border border-[#8B4513]/30 p-2 pl-4 mb-6 flex-row items-center shadow-sm">
          <Ionicons name="sparkles" size={20} color="#8B4513" />
          <TextInput
            placeholder="Crea un roadmap con IA (Próximamente)..."
            className="flex-1 ml-2 text-base text-[#3c2f2f] placeholder-[#8B451380]"
            editable={false}
          />
        </View>

        <FlatList
          data={roadmaps}
          keyExtractor={(item) => item.id}
          renderItem={renderRoadmapItem}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <TouchableOpacity
              onPress={() => setModalVisible(true)}
              className="bg-[#8B4513]/10 rounded-3xl p-5 mb-4 border border-[#8B4513]/20 flex-row items-center justify-center border-dashed"
            >
              <Ionicons name="add-circle-outline" size={28} color="#8B4513" />
              <Text className="text-xl font-bold text-[#8B4513] ml-3">
                Nuevo Roadmap
              </Text>
            </TouchableOpacity>
          }
          ListEmptyComponent={
            <View className="items-center justify-center mt-10">
              <Text className="text-[#8B4513]/60 text-lg font-medium text-center">
                Aún no tienes ningún Roadmap.{"\n"}¡Añade uno para empezar!
              </Text>
            </View>
          }
        />
      </View>

      {/* Modal para Crear Roadmap */}
      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <TouchableWithoutFeedback
          onPress={() => {
            setModalVisible(false);
            setNewRoadmapName("");
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="flex-1 justify-center items-center px-5"
            style={{ backgroundColor: "rgba(139, 69, 19, 0.4)" }}
          >
            <TouchableWithoutFeedback onPress={() => {}}>
              <View
                className="bg-[#F5E6C4] w-full rounded-3xl p-6 shadow-xl"
                style={{ elevation: 10 }}
              >
                <View className="flex-row items-center justify-between mb-4">
                  <Text className="text-2xl font-bold text-[#3c2f2f] flex-1">
                    Nuevo Roadmap
                  </Text>
                  <Ionicons
                    name="git-network-outline"
                    size={28}
                    color="#8B4513"
                  />
                </View>

                <Text className="text-[#3c2f2f] font-medium mb-2">
                  Nombre de la ruta/objetivo:
                </Text>
                <View className="bg-white rounded-2xl border border-[#8B4513]/20 p-1 px-4 mb-6">
                  <TextInput
                    value={newRoadmapName}
                    onChangeText={setNewRoadmapName}
                    placeholder="Ej. Desarrollador Backend..."
                    className="text-base text-[#3c2f2f] py-3 placeholder-[#8B451380]"
                    autoFocus
                    onSubmitEditing={handleCreate}
                  />
                </View>

                <View className="flex-row gap-3">
                  <TouchableOpacity
                    onPress={() => {
                      setModalVisible(false);
                      setNewRoadmapName("");
                    }}
                    className="flex-1 py-3 items-center justify-center rounded-2xl bg-[#8B4513]/10"
                  >
                    <Text className="text-[#8B4513] font-bold text-base">
                      Cancelar
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleCreate}
                    className="flex-1 py-3 items-center justify-center rounded-2xl bg-[#8B4513]"
                    style={{ elevation: 2 }}
                  >
                    <Text className="text-white font-bold text-base">
                      Crear
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Modal de Edición */}
      <EditItemModal
        visible={!!editingItem}
        onClose={() => setEditingItem(null)}
        onSave={(newName) => {
          if (editingItem) editRoadmap(editingItem.id, newName);
        }}
        initialValue={editingItem?.name || ""}
        title="Editar Roadmap"
        placeholder="Nuevo nombre..."
      />
    </SafeAreaView>
  );
}
