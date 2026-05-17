import { useGalleryStore } from "@/src/store/useGalleryStore";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ImageViewerScreen() {
  const { id, title } = useLocalSearchParams<{ id: string; title?: string }>();
  const router = useRouter();

  const image = useGalleryStore((state) =>
    state.images.find((img) => img.id === id),
  );

  const removeImage = useGalleryStore((state) => state.removeImage);

  if (!image) {
    return (
      <SafeAreaView className="flex-1 bg-black items-center justify-center">
        <Text className="text-white text-lg">Imagen no encontrada</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="mt-4 p-2 bg-white/20 rounded-lg"
        >
          <Text className="text-white">Volver</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const handleDelete = () => {
    removeImage(image.id);
    router.back();
  };

  const formattedDate = new Date(image.dateAdded).toLocaleDateString("es-ES", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top", "bottom"]}>
      {/* Custom transparent Header */}
      <View className="flex-row items-center justify-between px-5 py-4 z-10 absolute top-0 left-0 right-0 mt-8">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-3 bg-black/50 rounded-full"
        >
          <Ionicons name="close" size={28} color="white" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleDelete}
          className="p-3 bg-black/50 rounded-full"
        >
          <Ionicons name="trash-outline" size={24} color="#ff4444" />
        </TouchableOpacity>
      </View>

      {/* Image Content */}
      <View className="flex-1 items-center justify-center">
        <Image
          source={{ uri: image.uri }}
          className="w-full h-full"
          resizeMode="contain"
        />
      </View>

      {/* Footer Info Overlay */}
      <View className="absolute bottom-10 left-0 right-0 items-center px-4">
        <View className="bg-black/60 py-3 px-6 rounded-3xl w-full max-w-sm">
          <Text
            className="text-white font-bold text-center text-lg mb-1"
            numberOfLines={1}
          >
            {title || "Recuerdo"}
          </Text>
          <Text className="text-white/70 font-medium text-center text-sm capitalize">
            {formattedDate}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
