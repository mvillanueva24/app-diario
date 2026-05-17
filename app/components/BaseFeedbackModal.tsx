import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

interface BaseFeedbackModalProps {
  title: string;
  iconName: React.ComponentProps<typeof Ionicons>["name"];
  iconColor?: string;
  headerContent?: React.ReactNode;
  inputLabel: string;
  inputPlaceholder: string;
  inputValue: string;
  onInputValueChange: (val: string) => void;
  imageUri: string | null;
  onImageAttach: () => void;
  onImageRemove: () => void;
  onCancel: () => void;
  onSave: () => void;
  saveDisabled?: boolean;
  saveLabel?: string;
}

export function BaseFeedbackModal({
  title,
  iconName,
  iconColor = "#8B4513",
  headerContent,
  inputLabel,
  inputPlaceholder,
  inputValue,
  onInputValueChange,
  imageUri,
  onImageAttach,
  onImageRemove,
  onCancel,
  onSave,
  saveDisabled = false,
  saveLabel = "Guardar",
}: BaseFeedbackModalProps) {
  return (
    <TouchableWithoutFeedback onPress={onCancel}>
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
                {title}
              </Text>
              <Ionicons name={iconName} size={28} color={iconColor} />
            </View>

            {headerContent}

            {/* Input Area */}
            <Text className="text-[#3c2f2f] font-medium mb-2 mt-1">
              {inputLabel}
            </Text>
            <View className="bg-white rounded-2xl border border-[#8B4513]/20 p-3 min-h-[100px] mb-4">
              <TextInput
                multiline
                value={inputValue}
                onChangeText={onInputValueChange}
                placeholder={inputPlaceholder}
                className="flex-1 text-base text-[#3c2f2f] placeholder-[#8B451380]"
                style={{ textAlignVertical: "top" }}
                autoFocus
              />
            </View>

            {/* Image Attachment Area */}
            <View className="flex-row items-center justify-between">
              <TouchableOpacity
                onPress={onImageAttach}
                className="flex-row items-center py-2 px-4 rounded-xl bg-white border border-[#8B4513]/30"
              >
                <Ionicons name="camera-outline" size={20} color="#8B4513" />
                <Text className="text-[#8B4513] font-medium ml-2">Añadir Foto</Text>
              </TouchableOpacity>

              {imageUri && (
                <View className="relative">
                  <Image
                    source={{ uri: imageUri }}
                    className="w-12 h-12 rounded-lg"
                  />
                  <TouchableOpacity
                    onPress={onImageRemove}
                    className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1 z-10"
                  >
                    <Ionicons name="close" size={12} color="white" />
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Actions */}
            <View className="flex-row mt-6 gap-3">
              <TouchableOpacity
                onPress={onCancel}
                className="flex-1 py-3 items-center justify-center rounded-2xl bg-[#8B4513]/10"
              >
                <Text className="text-[#8B4513] font-bold text-base">Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={onSave}
                disabled={saveDisabled}
                className={`flex-1 py-3 items-center justify-center rounded-2xl bg-[#8B4513] ${
                  saveDisabled ? "opacity-50" : ""
                }`}
                style={{ elevation: 2 }}
              >
                <Text className="text-white font-bold text-base">{saveLabel}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}
