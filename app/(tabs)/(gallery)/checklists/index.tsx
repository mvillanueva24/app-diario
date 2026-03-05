import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGalleryStore } from "../../../store/useGalleryStore";

const { width } = Dimensions.get("window");

export default function ChecklistsGalleryScreen() {
  const router = useRouter();
  const images = useGalleryStore((state) => state.images);

  // Filtrar solo las de checklists
  const checklistImages = images.filter((img) => img.source === "checklist");

  // Agrupar por projectId
  const groups = checklistImages.reduce(
    (acc, img) => {
      const id = img.projectId || "unassigned";
      if (!acc[id]) {
        acc[id] = {
          name: img.projectName || "Sin Nombre",
          images: [],
        };
      }
      acc[id].images.push(img);
      return acc;
    },
    {} as Record<string, { name: string; images: typeof images }>,
  );

  const folders = Object.keys(groups).map((key) => ({
    id: key,
    ...groups[key],
  }));

  const navigateToProject = (id: string, name: string) => {
    router.push({
      pathname: "/(tabs)/(gallery)/folder/[...rest]",
      params: { rest: ["checklist", id], title: name },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F5E6C4]" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center px-5 py-4 border-b border-[#8B4513]/20 bg-[#F5E6C4] z-10">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 -ml-2 rounded-full"
        >
          <Ionicons name="arrow-back" size={28} color="#8B4513" />
        </TouchableOpacity>
        <Text className="text-2xl font-bold text-[#8B4513] ml-2">
          Mis Checklists
        </Text>
      </View>

      <ScrollView
        className="flex-1 px-5 pt-4"
        showsVerticalScrollIndicator={false}
      >
        {folders.length === 0 ? (
          <View className="items-center justify-center py-10 mt-10">
            <Ionicons
              name="folder-open-outline"
              size={64}
              color="#8B4513"
              style={{ opacity: 0.3 }}
            />
            <Text className="text-[#8B4513]/60 text-center mt-3 font-medium text-lg">
              Aún no tienes fotos de Checklists.
            </Text>
          </View>
        ) : (
          folders.map((folder) => (
            <TouchableOpacity
              key={folder.id}
              onPress={() => navigateToProject(folder.id, folder.name)}
              className="flex-row items-center bg-white p-4 rounded-2xl mb-4 border border-[#8B4513]/20 shadow-sm"
              activeOpacity={0.7}
            >
              <View className="bg-[#8B4513]/10 p-3 rounded-xl mr-4">
                <Ionicons name="folder" size={32} color="#8B4513" />
              </View>
              <View className="flex-1">
                <Text className="text-lg font-bold text-[#3c2f2f] mb-1">
                  {folder.name}
                </Text>
                <Text className="text-sm text-[#8B4513]/70">
                  {folder.images.length} fotos
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={24}
                color="#8B4513"
                style={{ opacity: 0.5 }}
              />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
