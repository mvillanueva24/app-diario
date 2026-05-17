import { useDiaryStore } from "@/src/store/useDiaryStore";
import { useGalleryStore } from "@/src/store/useGalleryStore";
import { useProgressStore } from "@/src/store/useProgressStore";
import { Alert } from "react-native";

// Utils
const getDiaryIndexForToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  const TOTAL_PAGES = 365 * 2;
  return TOTAL_PAGES - 1; // Hoy siempre es la última página
};

export function useProgressCompletion() {
  const { appendDailyText } = useDiaryStore();
  const toggleNodeInRoadmap = useProgressStore(
    (state) => state.toggleNodeInRoadmap,
  );
  const toggleTaskInChecklist = useProgressStore(
    (state) => state.toggleTaskInChecklist,
  );
  const toggleTaskInRoadmapNode = useProgressStore(
    (state) => state.toggleTaskInRoadmapNode,
  );
  const resolveError = useProgressStore((state) => state.resolveError);

  const checklists = useProgressStore((state) => state.checklists);
  const roadmaps = useProgressStore((state) => state.roadmaps);
  const addImageToGallery = useGalleryStore((state) => state.addImage);

  const handleTaskCompletion = async ({
    type,
    parentId,
    taskId,
    nodeId,
    taskName,
    observations,
    imageUri,
    imageRatio,
  }: {
    type: "roadmap" | "checklist" | "roadmapNodeTask";
    parentId: string;
    taskId: string;
    nodeId?: string;
    taskName: string;
    observations: string;
    imageUri: string | null;
    imageRatio: number;
  }) => {
    try {
      const todayIndex = getDiaryIndexForToday();

      // 1. Marcar la tarea como completada
      let projectName = "Proyecto";
      if (type === "roadmap") {
        toggleNodeInRoadmap(parentId, taskId, true);
        const r = roadmaps.find((r) => r.id === parentId);
        if (r) projectName = r.name;
      } else if (type === "roadmapNodeTask" && nodeId) {
        toggleTaskInRoadmapNode(parentId, nodeId, taskId, true);
        const r = roadmaps.find((r) => r.id === parentId);
        if (r) projectName = r.name;
      } else if (type === "checklist") {
        toggleTaskInChecklist(parentId, taskId, true);
        const c = checklists.find((c) => c.id === parentId);
        if (c) projectName = c.name;
      }

      // 2. Guardar imagen
      let inlineImageText = "";
      if (imageUri) {
        addImageToGallery({
          uri: imageUri,
          source: type === "checklist" ? "checklist" : "roadmap",
          projectId: parentId,
          projectName: projectName,
          taskId: taskId,
          aspectRatio: imageRatio,
        });

        const diaryImgId = addImageToGallery({
          uri: imageUri,
          source: "diary",
          diaryDateIndex: todayIndex,
          aspectRatio: imageRatio,
        });

        const prefix = "\n";
        inlineImageText = `${prefix}[[IMAGE:${diaryImgId}]]\n`;
      }

      // 3. Diario
      let entryTitle = "";
      let obsPrefix = "📝 Notas:";
      let defaultObs = "Todo salió según lo planeado.";

      if (type === "checklist") {
        entryTitle = `🎯 ¡Tarea completada! Finalicé "${taskName}" de mi checklist '${projectName}'.`;
      } else {
        entryTitle = `🚀 ¡Un paso más cerca de la meta! Avancé en mi roadmap '${projectName}' completando: "${taskName}".`;
        obsPrefix = "✨ Observaciones:";
        defaultObs = "¡A seguir dándole!";
      }

      const formattedEntry = `${entryTitle}\n${obsPrefix} ${
        observations.trim() || defaultObs
      }${inlineImageText}`;
      appendDailyText(todayIndex, formattedEntry);

      return true;
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "No se pudo guardar completamente la tarea.");
      return false;
    }
  };

  const handleErrorResolution = async ({
    errorId,
    errorTitle,
    learning,
    imageUri,
    imageRatio,
  }: {
    errorId: string;
    errorTitle: string;
    learning: string;
    imageUri: string | null;
    imageRatio: number;
  }) => {
    try {
      const todayIndex = getDiaryIndexForToday();

      resolveError(errorId, learning.trim());

      let inlineImageText = "";
      if (imageUri) {
        addImageToGallery({
          uri: imageUri,
          source: "error",
          projectName: "Errores y Aprendizajes",
          aspectRatio: imageRatio,
        });

        const diaryImgId = addImageToGallery({
          uri: imageUri,
          source: "diary",
          diaryDateIndex: todayIndex,
          aspectRatio: imageRatio,
        });

        const prefix = "\n";
        inlineImageText = `${prefix}[[IMAGE:${diaryImgId}]]\n`;
      }

      const formattedEntry = `🔧 ¡Problema superado! Hoy resolví un desafío que me tenía bloqueado: "${errorTitle}".\n💡 Mi mayor aprendizaje fue: ${
        learning.trim() || "¡Que de todos los errores se aprende algo nuevo!"
      }${inlineImageText}`;
      appendDailyText(todayIndex, formattedEntry);

      return true;
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "No se pudo guardar la lección aprendida.");
      return false;
    }
  };

  return {
    handleTaskCompletion,
    handleErrorResolution,
  };
}
