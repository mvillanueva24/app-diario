import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert } from "react-native";

export function useImagePicker() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageRatio, setImageRatio] = useState<number>(1);

  const handleAttachImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert("Permiso Denegado", "Se necesita permiso para acceder a tus fotos.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        setImageUri(asset.uri);
        if (asset.width && asset.height) {
          setImageRatio(asset.width / asset.height);
        }
      }
    } catch (error) {
      Alert.alert("Error", "No se pudo abrir la galería fotográfica.");
      console.error("ImagePicker error:", error);
    }
  };

  const clearImage = () => {
    setImageUri(null);
    setImageRatio(1);
  };

  return {
    imageUri,
    imageRatio,
    handleAttachImage,
    clearImage,
  };
}
