import { useThrottledNavigation } from "@/src/hooks/useThrottledNavigation";
import { SavedImage, useGalleryStore } from "@/src/store/useGalleryStore";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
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

export default function ErrorsGalleryScreen() {
  const router = useRouter();
  const allImages = useGalleryStore((state: any) => state.images);
  const throttle = useThrottledNavigation();

  // Filtrar solo las imágenes de errores
  const errorImages = useMemo(() => {
    return allImages.filter((img: SavedImage) => img.source === "error");
  }, [allImages]);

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
      <View className="flex-row items-center px-5 py-4 border-b border-[#8B4513]/20 bg-[#F5E6C4] z-10">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 -ml-2 rounded-full"
        >
          <Ionicons name="arrow-back" size={28} color="#8B4513" />
        </TouchableOpacity>
        <Text className="text-2xl font-bold text-[#8B4513] ml-2">
          Tus Errores
        </Text>
      </View>

      <ScrollView
        className="flex-1 px-5 pt-4"
        showsVerticalScrollIndicator={false}
      >
        {errorImages.length === 0 ? (
          <View className="items-center justify-center py-10 mt-10">
            <Ionicons
              name="images-outline"
              size={64}
              color="#8B4513"
              style={{ opacity: 0.3 }}
            />
            <Text className="text-[#8B4513]/60 text-center mt-3 font-medium text-lg">
              Aún no tienes fotos guardadas de tus errores.
            </Text>
          </View>
        ) : (
          <View
            className="flex-row flex-wrap"
            style={{ gap: GAP, paddingBottom: 40 }}
          >
            {errorImages.map((img: SavedImage) => (
              <TouchableOpacity
                key={img.id}
                onPress={() => navigateToImage(img.id, "Aprendizaje")}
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
