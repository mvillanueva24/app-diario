import { useDiaryStore } from "@/src/store/useDiaryStore";
import { useGalleryStore } from "@/src/store/useGalleryStore";
import Ionicons from "@expo/vector-icons/Ionicons";
import React, { memo, useEffect, useMemo, useRef } from "react";
import {
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { TOTAL_PAGES, getDateKey } from "../utils/dateHelpers";

export const DiaryPage = memo(
  ({
    index,
    isClose,
    isCurrentPage,
    baseDate,
    insetsBottom,
    lineHeight,
  }: {
    index: number;
    isClose: boolean;
    isCurrentPage: boolean;
    baseDate: Date;
    insetsBottom: number;
    lineHeight: number;
  }) => {
    const getDateFromIndex = (idx: number) => {
      const diffDays = TOTAL_PAGES - 1 - idx;
      const d = new Date(baseDate);
      d.setDate(d.getDate() - diffDays);
      return d;
    };

    const dateKey = useMemo(
      () => getDateKey(getDateFromIndex(index)),
      [index, baseDate],
    );

    const currentText = useDiaryStore(
      (state) => state.dailyTexts[dateKey] || "",
    );
    const setDailyText = useDiaryStore((state) => state.setDailyText);

    const allImages = useGalleryStore((state) => state.images);
    const dayImages = useMemo(() => {
      return allImages.filter(
        (img) => img.source === "diary" && img.diaryDateIndex === dateKey,
      );
    }, [allImages, dateKey]);

    const removeImage = useGalleryStore((state) => state.removeImage);

    // Parse the text looking for [[IMAGE:xyz]] markers
    // textChunks will contain alternating text and image marker strings.
    // e.g. ["Hola ", "[[IMAGE:123]]", " mundo"]
    const textChunks = useMemo(() => {
      return currentText.split(/(\[\[IMAGE:.*?\]\])/g);
    }, [currentText]);

    const prevChunksLength = useRef(textChunks.length);
    const inputRefs = useRef<(TextInput | null)[]>([]);

    useEffect(() => {
      // Si se añadieron nuevos fragmentos (por ejemplo al insertar imagen), enfocamos el TextInput de continuación
      if (isCurrentPage && textChunks.length > prevChunksLength.current) {
        setTimeout(() => {
          const stateCursor = useDiaryStore.getState().lastCursor;
          if (stateCursor && stateCursor.dateKey === dateKey) {
            inputRefs.current[stateCursor.chunkIndex]?.focus();
          } else {
            inputRefs.current[textChunks.length - 1]?.focus();
          }
        }, 100);
      }
      prevChunksLength.current = textChunks.length;
    }, [textChunks.length, isCurrentPage, dateKey]);

    if (!isClose) {
      return <View className="flex-1 bg-[#F5E6C4]" />;
    }


    const updateCurrentText = (text: string) => {
      setDailyText(dateKey, text);
    };

    const handleTextChange = (chunkIndex: number, newText: string) => {
      const newChunks = [...textChunks];
      newChunks[chunkIndex] = newText;
      updateCurrentText(newChunks.join(""));
    };

    const removeImageMarker = (chunkIndex: number, imgId: string) => {
      const newChunks = [...textChunks];
      newChunks.splice(chunkIndex, 1);
      updateCurrentText(newChunks.join(""));
      removeImage(imgId); // También se elimina de la galería general
    };

    return (
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingBottom: insetsBottom + 100,
          minHeight: "100%",
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="px-5 pt-4 flex-1">
          {textChunks.map((chunk, i) => {
            // Revisa si este bloque es una imagen
            const isImageMatch = chunk.match(/^\[\[IMAGE:(.*?)\]\]$/);

            if (isImageMatch) {
              const imgId = isImageMatch[1];
              const imageRecord = dayImages.find((img) => img.id === imgId);

              // Si por alguna razón la imagen fue borrada visualmente, solo mostramos el texto muerto
              if (!imageRecord) {
                return (
                  <Text key={i} className="text-[#8B4513]/40 italic py-2">
                    [Imagen eliminada]
                  </Text>
                );
              }

              return (
                <View key={i} className="my-1 relative items-center">
                  <Image
                    source={{ uri: imageRecord.uri }}
                    className="w-full rounded-2xl bg-[#8B4513]/10"
                    resizeMode="contain"
                    style={{
                      aspectRatio: imageRecord.aspectRatio || 1, // respeta la altura original sin cortarla
                      borderWidth: 1,
                      borderColor: "rgba(139, 69, 19, 0.2)",
                    }}
                  />
                  {isCurrentPage && (
                    <TouchableOpacity
                      onPress={() => removeImageMarker(i, imgId)}
                      className="absolute top-2 right-2 bg-red-500 rounded-full p-2"
                    >
                      <Ionicons name="close" size={16} color="white" />
                    </TouchableOpacity>
                  )}
                </View>
              );
            }

            // Si es el último chunk, haz que crezca hasta el final, o si no hay bloques de imagen también
            const minHeight = textChunks.length === 1 ? 300 : undefined;
            const isLastChunk = i === textChunks.length - 1;

            return (
              <TextInput
                key={i}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                multiline
                value={chunk}
                onChangeText={(text) => handleTextChange(i, text)}
                onSelectionChange={(e) => {
                  useDiaryStore.getState().setLastCursor({
                    dateKey: dateKey,
                    chunkIndex: i,
                    position: e.nativeEvent.selection.start,
                  });
                }}
                editable={isCurrentPage}
                placeholder={
                  i === 0
                    ? index === TOTAL_PAGES - 1
                      ? "Querido diario..."
                      : `Diario del ${getDateFromIndex(index).toLocaleDateString("es-ES")}...`
                    : ""
                }
                placeholderTextColor="rgba(139, 69, 19, 0.5)"
                className="text-[#3c2f2f]"
                style={{
                  lineHeight: lineHeight,
                  fontSize: 18,
                  minHeight: isLastChunk ? 80 : undefined,
                  textAlignVertical: "top",
                  paddingBottom: isLastChunk ? 40 : 0,
                }}
              />
            );
          })}
        </View>

        {/* Imágenes legacy que no tienen tag markdown embebido, añadidas antes de la actualización */}
        {dayImages.length > 0 && (
          <View className="px-5 pb-10 flex-row flex-wrap gap-2 mt-4 border-t border-[#8B4513]/10 pt-4">
            {dayImages
              .filter((img) => !currentText.includes(`[[IMAGE:${img.id}]]`))
              .map((img) => (
                <Image
                  key={img.id}
                  source={{ uri: img.uri }}
                  className="w-24 h-24 rounded-2xl bg-[#8B4513]/10 opacity-70"
                  style={{
                    borderWidth: 1,
                    borderColor: "rgba(139, 69, 19, 0.2)",
                  }}
                />
              ))}
          </View>
        )}
      </ScrollView>
    );
  },
);
