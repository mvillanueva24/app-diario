import Ionicons from "@expo/vector-icons/Ionicons";
import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

interface EditNodeModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (title: string, description: string) => void;
  initialTitle: string;
  initialDescription: string;
}

export function EditNodeModal({
  visible,
  onClose,
  onSave,
  initialTitle,
  initialDescription,
}: EditNodeModalProps) {
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);

  useEffect(() => {
    if (visible) {
      setTitle(initialTitle);
      setDescription(initialDescription);
    }
  }, [visible, initialTitle, initialDescription]);

  const handleSave = () => {
    if (!title.trim() || !description.trim()) return;
    onSave(title.trim(), description.trim());
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 bg-black/50 justify-center px-4 pb-10">
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : "position"}
              keyboardVerticalOffset={Platform.OS === "ios" ? 40 : 0}
            >
              <View
                className="bg-[#F5E6C4] w-full max-w-sm self-center rounded-3xl p-6 shadow-xl"
                style={{ elevation: 10 }}
              >
                {/* Header */}
                <View className="flex-row items-center justify-between mb-4">
                  <Text className="text-2xl font-bold text-[#3c2f2f] flex-1 mr-4">
                    Editar Nodo
                  </Text>
                  <TouchableOpacity
                    onPress={onClose}
                    className="bg-white/50 p-2 rounded-full"
                  >
                    <Ionicons name="close" size={24} color="#8B4513" />
                  </TouchableOpacity>
                </View>

                {/* Input Title */}
                <Text className="text-[#8B4513] font-bold text-base mb-2">
                  Título
                </Text>
                <View className="bg-white flex-row items-center px-4 py-3 rounded-2xl border border-[#8B4513]/30 mb-4">
                  <Ionicons name="text-outline" size={20} color="#8B4513" />
                  <TextInput
                    value={title}
                    onChangeText={setTitle}
                    placeholder="Ej. Aprender useState"
                    className="flex-1 ml-2 text-base text-[#3c2f2f]"
                    autoFocus
                  />
                </View>

                {/* Input Description */}
                <Text className="text-[#8B4513] font-bold text-base mb-2">
                  Descripción Breve
                </Text>
                <View className="bg-white flex-row px-4 py-3 rounded-2xl border border-[#8B4513]/30 mb-6">
                  <Ionicons
                    name="document-text-outline"
                    size={20}
                    color="#8B4513"
                    style={{ marginTop: 2 }}
                  />
                  <TextInput
                    value={description}
                    onChangeText={setDescription}
                    placeholder="Pequeño resumen de esta meta..."
                    className="flex-1 ml-2 text-base text-[#3c2f2f]"
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                  />
                </View>

                {/* Action Buttons */}
                <View className="flex-row gap-3">
                  <TouchableOpacity
                    onPress={onClose}
                    className="flex-1 bg-white border border-[#8B4513]/20 py-4 rounded-2xl items-center"
                  >
                    <Text className="text-[#8B4513] font-bold text-lg">
                      Cancelar
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleSave}
                    disabled={!title.trim() || !description.trim() || (title.trim() === initialTitle && description.trim() === initialDescription)}
                    className={`flex-1 py-4 rounded-2xl items-center ${
                      !title.trim() || !description.trim() || (title.trim() === initialTitle && description.trim() === initialDescription)
                        ? "bg-[#8B4513]/50"
                        : "bg-[#8B4513]"
                    }`}
                  >
                    <Text className="text-white font-bold text-lg">Guardar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}
