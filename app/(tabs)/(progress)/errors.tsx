import { useThrottledNavigation } from "@/src/hooks/useThrottledNavigation";
import { ErrorItem, useProgressStore } from "@/src/store/useProgressStore";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EditItemModal } from "@/src/components/EditItemModal";

export default function ErrorsScreen() {
  const router = useRouter();
  const errorLog = useProgressStore((state) => state.errorLog);
  const logError = useProgressStore((state) => state.logError);
  const editError = useProgressStore((state) => state.editError);
  const deleteError = useProgressStore((state) => state.deleteError);
  const [newError, setNewError] = useState("");
  const throttle = useThrottledNavigation();

  const [editingItem, setEditingItem] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const handleCreateError = () => {
    if (newError.trim()) {
      logError(newError.trim());
      setNewError("");
    }
  };

  const handleErrorPress = (err: ErrorItem) => {
    // Si no está resuelto, abrir modal de aprendizaje
    if (!err.resolved) {
      throttle(() =>
        router.push({
          pathname: "/(tabs)/(progress)/error-modal",
          params: { errorId: err.id, errorTitle: err.title },
        }),
      );
    }
  };

  const handleLongPress = (err: ErrorItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      "Opciones de Error",
      `¿Qué deseas hacer con el registro de error?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Editar Texto",
          onPress: () => setEditingItem({ id: err.id, name: err.title }),
        },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => {
            Alert.alert(
              "Eliminar Error",
              "¿Estás seguro de que deseas eliminar este error del registro?",
              [
                { text: "Cancelar", style: "cancel" },
                {
                  text: "Eliminar",
                  style: "destructive",
                  onPress: () => deleteError(err.id),
                },
              ],
            );
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F5E6C4]" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center px-5 py-4 border-b border-[#8B4513]/20">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Ionicons name="arrow-back" size={24} color="#8B4513" />
        </TouchableOpacity>
        <Ionicons
          name="warning-outline"
          size={24}
          color="#8B4513"
          className="mr-2"
        />
        <Text className="text-xl font-bold text-[#8B4513] ml-2">
          Registro de Errores
        </Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView className="flex-1 px-5 pt-4">
          {errorLog.length === 0 ? (
            <View className="items-center justify-center py-10 opacity-50">
              <Ionicons
                name="checkmark-circle-outline"
                size={64}
                color="#8B4513"
              />
              <Text className="text-[#8B4513] text-lg text-center mt-4">
                ¡Excelente! No tienes errores sin resolver.
              </Text>
            </View>
          ) : (
            errorLog.map((err) => (
              <TouchableOpacity
                key={err.id}
                onPress={() => handleErrorPress(err)}
                onLongPress={() => handleLongPress(err)}
                delayLongPress={250}
                activeOpacity={err.resolved ? 1 : 0.7}
                className={`bg-white rounded-2xl p-4 mb-3 shadow-sm border border-[#8B4513]/10 flex-row items-center justify-between ${
                  err.resolved ? "opacity-60" : ""
                }`}
              >
                <View className="flex-1 mr-4">
                  <Text
                    className={`text-lg font-semibold ${
                      err.resolved
                        ? "text-[#8B4513]/60 line-through"
                        : "text-[#3c2f2f]"
                    }`}
                  >
                    {err.title}
                  </Text>
                  {err.learning && (
                    <Text className="text-[#8B4513] italic text-sm mt-1">
                      💡 Lección: {err.learning}
                    </Text>
                  )}
                  <Text className="text-[#8B4513]/40 text-xs mt-1">
                    {new Date(err.dateCreated).toLocaleDateString("es-ES")}
                  </Text>
                </View>
                {!err.resolved && (
                  <Ionicons
                    name="chevron-forward-outline"
                    size={24}
                    color="#8B4513"
                  />
                )}
                {err.resolved && (
                  <Ionicons name="checkmark-circle" size={24} color="green" />
                )}
              </TouchableOpacity>
            ))
          )}
        </ScrollView>

        {/* Create Input Area */}
        <View className="bg-white p-4 border-t border-[#8B4513]/20 flex-row items-center justify-between px-5">
          <TextInput
            value={newError}
            onChangeText={setNewError}
            placeholder="¿Qué error cometí hoy?"
            placeholderTextColor="rgba(139, 69, 19, 0.4)"
            className="flex-1 mr-4 border border-[#8B4513]/20 rounded-xl px-4 py-3 text-base text-[#3c2f2f]"
            onSubmitEditing={handleCreateError}
            returnKeyType="done"
          />
          <TouchableOpacity
            onPress={handleCreateError}
            disabled={!newError.trim()}
            className={`w-12 h-12 rounded-xl items-center justify-center bg-[#8B4513] ${
              !newError.trim() ? "opacity-50" : ""
            }`}
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Modal de Edición */}
      <EditItemModal
        visible={!!editingItem}
        onClose={() => setEditingItem(null)}
        onSave={(newTitle) => {
          if (editingItem) editError(editingItem.id, newTitle);
        }}
        initialValue={editingItem?.name || ""}
        title="Editar Error"
        placeholder="Describe el error..."
      />
    </SafeAreaView>
  );
}
