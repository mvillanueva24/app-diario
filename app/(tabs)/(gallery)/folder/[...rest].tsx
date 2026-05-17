import { useGalleryStore } from "@/src/store/useGalleryStore";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  Dimensions,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const PADDING = 20;
const GAP = 8;
const ITEM_WIDTH = Math.floor((width - PADDING * 2 - GAP * 2) / 3);

export default function ProjectGalleryGridScreen() {
  const { rest, title } = useLocalSearchParams<{
    rest: string[];
    title?: string;
  }>();
  const router = useRouter();

  const sourceType = rest?.[0]; // "checklist" o "roadmap"
  const projectId = rest?.[1];

  const allImages = useGalleryStore((state) => state.images);
  const images = React.useMemo(() => {
    return allImages.filter(
      (img) => img.source === sourceType && img.projectId === projectId,
    );
  }, [allImages, sourceType, projectId]);

  const navigateToImage = (id: string) => {
    router.push({
      pathname: "/(tabs)/(gallery)/image-viewer",
      params: { id, title: title || "Recuerdo" },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F5E6C4]" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 py-4 border-b border-[#8B4513]/20 bg-[#F5E6C4] z-10">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 -ml-2 rounded-full"
        >
          <Ionicons name="arrow-back" size={28} color="#8B4513" />
        </TouchableOpacity>
        <Text
          className="text-2xl font-bold text-[#8B4513] ml-2 flex-1"
          numberOfLines={1}
        >
          {title || "Galería del Proyecto"}
        </Text>
      </View>

      <ScrollView
        className="flex-1 px-5 pt-4"
        showsVerticalScrollIndicator={false}
      >
        {images.length === 0 ? (
          <View className="items-center justify-center py-10 mt-10">
            <Ionicons
              name="images-outline"
              size={64}
              color="#8B4513"
              style={{ opacity: 0.3 }}
            />
            <Text className="text-[#8B4513]/60 text-center mt-3 font-medium text-lg">
              Carpeta vacía.
            </Text>
          </View>
        ) : (
          <View
            className="flex-row flex-wrap"
            style={{ gap: GAP, paddingBottom: 40 }}
          >
            {images.map((img) => (
              <TouchableOpacity
                key={img.id}
                onPress={() => navigateToImage(img.id)}
                activeOpacity={0.8}
              >
                <Image
                  source={{ uri: img.uri }}
                  style={{
                    width: ITEM_WIDTH,
                    height: ITEM_WIDTH,
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: "rgba(139, 69, 19, 0.15)",
                  }}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
