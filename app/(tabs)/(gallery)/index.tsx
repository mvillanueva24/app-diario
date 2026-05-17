import { useThrottledNavigation } from "@/src/hooks/useThrottledNavigation";
import { useGalleryStore } from "@/src/store/useGalleryStore";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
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

export default function GalleryScreen() {
  const router = useRouter();
  const images = useGalleryStore((state) => state.images);
  const throttle = useThrottledNavigation();

  // Filtramos solo las fotos del diario para la grilla principal
  const diaryImages = React.useMemo(() => {
    return images.filter((img) => img.source === "diary");
  }, [images]);

  const navigateToFolder = (path: string) => {
    throttle(() => router.push(path as any));
  };

  const navigateToImage = (id: string, name: string) => {
    throttle(() =>
      router.push({
        pathname: "/(tabs)/(gallery)/image-viewer",
        params: { id, title: name },
      }),
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F5E6C4]" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 py-4 border-b border-[#8B4513]/20 bg-[#F5E6C4] z-10">
        <Text className="text-2xl font-extrabold text-[#8B4513]">Galería</Text>
      </View>

      <ScrollView
        className="flex-1 px-5 pt-4"
        showsVerticalScrollIndicator={false}
      >
        {/* Carpetas Principales */}
        <View className="flex-row flex-wrap gap-4 mb-8 justify-between">
          {/* Carpeta Checklists */}
          <TouchableOpacity
            onPress={() => navigateToFolder("/(tabs)/(gallery)/checklists")}
            className="bg-white p-4 rounded-3xl items-center justify-center border border-[#8B4513]/20 shadow-sm"
            style={{ width: "47%" }}
          >
            <Ionicons
              name="folder"
              size={48}
              color="#8B4513"
              className="mb-2"
            />
            <Text className="text-[#3c2f2f] font-bold text-center">
              Mis Checklists
            </Text>
          </TouchableOpacity>

          {/* Carpeta Roadmaps */}
          <TouchableOpacity
            onPress={() => navigateToFolder("/(tabs)/(gallery)/roadmaps")}
            className="bg-white p-4 rounded-3xl items-center justify-center border border-[#8B4513]/20 shadow-sm"
            style={{ width: "47%" }}
          >
            <Ionicons
              name="folder"
              size={48}
              color="#8B4513"
              className="mb-2"
            />
            <Text className="text-[#3c2f2f] font-bold text-center">
              Mis Roadmaps
            </Text>
          </TouchableOpacity>

          {/* Carpeta Errores */}
          <TouchableOpacity
            onPress={() => navigateToFolder("/(tabs)/(gallery)/errors")}
            className="bg-white p-4 rounded-3xl items-center justify-center border border-red-900/10 shadow-sm"
            style={{ width: "47%" }}
          >
            <Ionicons
              name="warning"
              size={48}
              color="#8B4513"
              className="mb-2"
            />
            <Text className="text-[#3c2f2f] font-bold text-center">
              Tus Errores
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sección de Diario */}
        <View className="mb-4 flex-row items-center">
          <Ionicons name="images-outline" size={24} color="#8B4513" />
          <Text className="text-xl font-bold text-[#8B4513] ml-2">
            Recuerdos del Diario
          </Text>
        </View>

        {/* Grilla de imágenes plana */}
        {diaryImages.length === 0 ? (
          <View className="items-center justify-center py-10">
            <Ionicons
              name="camera-outline"
              size={48}
              color="#8B4513"
              style={{ opacity: 0.3 }}
            />
            <Text className="text-[#8B4513]/60 text-center mt-3 font-medium">
              Aún no tienes fotos en tu diario.
            </Text>
          </View>
        ) : (
          <View
            className="flex-row flex-wrap"
            style={{ gap: GAP, paddingBottom: 40 }}
          >
            {diaryImages.map((img) => (
              <TouchableOpacity
                key={img.id}
                onPress={() => navigateToImage(img.id, "Recuerdo del Diario")}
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
