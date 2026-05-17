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
import Ionicons from "@expo/vector-icons/Ionicons";

interface EditItemModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (newName: string) => void;
  initialValue: string;
  title: string;
  placeholder?: string;
}

export function EditItemModal({
  visible,
  onClose,
  onSave,
  initialValue,
  title,
  placeholder = "Escribe aquí...",
}: EditItemModalProps) {
  const [value, setValue] = useState(initialValue);

  // Reset value when modal opens
  useEffect(() => {
    if (visible) {
      setValue(initialValue);
    }
  }, [visible, initialValue]);

  const handleSave = () => {
    if (value.trim()) {
      onSave(value.trim());
      onClose();
    }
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
              <View className="bg-[#F5E6C4] rounded-3xl p-6 shadow-xl border border-[#8B4513]/20 w-full max-w-sm self-center">
                <Text className="text-xl font-bold text-[#8B4513] mb-4 text-center">
                  {title}
                </Text>

                <View className="bg-white flex-row items-center px-4 py-3 rounded-2xl border border-[#8B4513]/30 mb-6">
                  <Ionicons name="pencil-outline" size={20} color="#8B4513" />
                  <TextInput
                    value={value}
                    onChangeText={setValue}
                    placeholder={placeholder}
                    className="flex-1 ml-2 text-base text-[#3c2f2f]"
                    autoFocus
                    onSubmitEditing={handleSave}
                  />
                </View>

                <View className="flex-row gap-3">
                  <TouchableOpacity
                    onPress={onClose}
                    className="flex-1 bg-white border border-[#8B4513]/20 py-3 rounded-xl items-center"
                  >
                    <Text className="text-[#8B4513] font-bold">Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleSave}
                    disabled={!value.trim() || value.trim() === initialValue}
                    className={`flex-1 py-3 rounded-xl items-center ${
                      !value.trim() || value.trim() === initialValue
                        ? "bg-[#8B4513]/50"
                        : "bg-[#8B4513]"
                    }`}
                  >
                    <Text className="text-white font-bold">Guardar</Text>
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
