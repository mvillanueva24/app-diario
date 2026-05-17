import { useImagePicker } from "@/src/hooks/useImagePicker";
import { useProgressCompletion } from "@/src/hooks/useProgressCompletion";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import { Text, View } from "react-native";
import { BaseFeedbackModal } from "@/src/components/BaseFeedbackModal";

export default function ErrorModalScreen() {
  const { errorId, errorTitle } = useLocalSearchParams<{
    errorId: string;
    errorTitle: string;
  }>();

  const [learning, setLearning] = useState("");
  const route = useRouter();

  const { imageUri, imageRatio, handleAttachImage, clearImage } =
    useImagePicker();
  const { handleErrorResolution } = useProgressCompletion();

  const [isSaving, setIsSaving] = useState(false);
  const savingRef = useRef(false);

  const handleSave = async () => {
    if (savingRef.current) return; // Guard against double-tap
    savingRef.current = true;
    setIsSaving(true);
    const success = await handleErrorResolution({
      errorId,
      errorTitle,
      learning,
      imageUri,
      imageRatio,
    });
    setIsSaving(false);

    if (success) {
      route.back();
    }
  };

  const handleCancel = () => {
    route.back();
  };

  const headerContent = (
    <View className="bg-red-500/10 p-3 rounded-xl border border-red-500/20 mb-4">
      <Text className="text-red-900 font-bold mb-1">El problema fue:</Text>
      <Text className="text-red-900/80 italic">{errorTitle}</Text>
    </View>
  );

  return (
    <BaseFeedbackModal
      title="Aprende del Error"
      iconName="bulb"
      iconColor="#D4AF37"
      headerContent={headerContent}
      inputLabel="¿Qué aprendiste de esta situación?"
      inputPlaceholder="Escríbelo para que no te vuelva a pasar..."
      inputValue={learning}
      onInputValueChange={setLearning}
      imageUri={imageUri}
      onImageAttach={handleAttachImage}
      onImageRemove={clearImage}
      onCancel={handleCancel}
      onSave={handleSave}
      saveDisabled={isSaving || !learning.trim()}
      saveLabel="Guardar Lección"
    />
  );
}
