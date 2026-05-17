import { useImagePicker } from "@/src/hooks/useImagePicker";
import { useProgressCompletion } from "@/src/hooks/useProgressCompletion";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import { Text } from "react-native";
import { BaseFeedbackModal } from "@/src/components/BaseFeedbackModal";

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

  const { imageUri, imageRatio, handleAttachImage, clearImage } =
    useImagePicker();
  const { handleTaskCompletion } = useProgressCompletion();

  const [isSaving, setIsSaving] = useState(false);
  const savingRef = useRef(false);

  const handleSave = async () => {
    if (savingRef.current) return; // Guard against double-tap
    savingRef.current = true;
    setIsSaving(true);
    const success = await handleTaskCompletion({
      type,
      parentId,
      taskId,
      nodeId,
      taskName,
      observations,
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
    <>
      <Text className="text-[#8B4513] text-lg font-semibold mb-1">
        {taskName}
      </Text>
      {taskDescription ? (
        <Text className="text-[#8B4513]/70 mb-4">{taskDescription}</Text>
      ) : null}
    </>
  );

  return (
    <BaseFeedbackModal
      title="¡Meta Completada!"
      iconName="trophy"
      headerContent={headerContent}
      inputLabel="Observaciones para el diario:"
      inputPlaceholder="¿Qué aprendiste? ¿Fue difícil?..."
      inputValue={observations}
      onInputValueChange={setObservations}
      imageUri={imageUri}
      onImageAttach={handleAttachImage}
      onImageRemove={clearImage}
      onCancel={handleCancel}
      onSave={handleSave}
      saveDisabled={isSaving}
    />
  );
}
