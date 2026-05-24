import { useDiaryStore } from "@/src/store/useDiaryStore";
import { useGalleryStore } from "@/src/store/useGalleryStore";
import Ionicons from "@expo/vector-icons/Ionicons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import PagerView from "react-native-pager-view";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { DiaryPage } from "./components/DiaryPage";
import { MonthlyPage } from "./components/MonthlyPage";
import { WeeklyPage } from "./components/WeeklyPage";
import {
  getDayIndex,
  getStartOfMonth,
  getStartOfWeek,
  getDateKey,
  TOTAL_MONTHS,
  TOTAL_PAGES,
  TOTAL_WEEKS,
  ViewMode,
} from "./utils/dateHelpers";

export default function DiaryScreen() {
  const insets = useSafeAreaInsets();
  const lineHeight = 28;
  const dayPagerRef = useRef<PagerView>(null);
  const weekPagerRef = useRef<PagerView>(null);
  const monthPagerRef = useRef<PagerView>(null);

  // Guardar la fecha base exacta (hoy, medianoche) para cálculos precisos
  const [baseDate] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const [currentDate, setCurrentDate] = useState(baseDate);
  // Indices actuales para cada PagerView
  const [currentDayIndex, setCurrentDayIndex] = useState(TOTAL_PAGES - 1);
  const [currentWeekIndex, setCurrentWeekIndex] = useState(TOTAL_WEEKS - 1);
  const [currentMonthIndex, setCurrentMonthIndex] = useState(TOTAL_MONTHS - 1);

  const [showPicker, setShowPicker] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("day");

  const addImageToGallery = useGalleryStore((state) => state.addImage);

  const handleAttachImage = async () => {
    try {
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        alert(
          "Se necesita permiso a la galería para añadir imágenes al diario.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled || !result.assets || !result.assets[0]) {
        return;
      }

      const asset = result.assets[0];
      const currentDate = new Date(baseDate);
      currentDate.setDate(currentDate.getDate() - (TOTAL_PAGES - 1 - currentDayIndex));
      const dateKey = getDateKey(currentDate);

      const imgId = await addImageToGallery({
        uri: asset.uri,
        source: "diary",
        diaryDateIndex: dateKey,
        aspectRatio:
          asset.height && asset.width ? asset.width / asset.height : 1,
      });

      if (!imgId) return;

      // Añadimos el marker al texto actual partiendo exactamente donde teníamos el cursor
      const stateStore = useDiaryStore.getState();
      const currentText = stateStore.dailyTexts[dateKey] || "";
      const lastCursor = stateStore.lastCursor;

      const newMarker = `[[IMAGE:${imgId}]]`;

      if (lastCursor && lastCursor.dateKey === dateKey) {
        const chunks = currentText.split(/(\[\[IMAGE:.*?\]\])/g);

        if (lastCursor.chunkIndex < chunks.length) {
          const chunkStr = chunks[lastCursor.chunkIndex];
          const newChunkStr =
            chunkStr.slice(0, lastCursor.position) +
            newMarker +
            chunkStr.slice(lastCursor.position);

          chunks[lastCursor.chunkIndex] = newChunkStr;

          stateStore.setDailyText(dateKey, chunks.join(""));
          stateStore.setLastCursor({
            dateKey: dateKey,
            chunkIndex: lastCursor.chunkIndex + 2,
            position: 0,
          });
        } else {
          stateStore.setDailyText(dateKey, currentText + newMarker);
        }
      } else {
        stateStore.setDailyText(dateKey, currentText + newMarker);
      }
    } catch (error) {
      console.error("Error asíncrono en carga desde ImagePicker:", error);
      alert("Ocurrió un error inesperado al cargar la imagen de tu carrete.");
    }
  };

  const getWeekIndex = useCallback(
    (targetDate: Date) => {
      const baseMonday = getStartOfWeek(baseDate);
      const targetMonday = getStartOfWeek(targetDate);
      const diffTime = baseMonday.getTime() - targetMonday.getTime();
      const diffWeeks = Math.round(diffTime / (1000 * 60 * 60 * 24 * 7));
      return Math.max(0, TOTAL_WEEKS - 1 - diffWeeks);
    },
    [baseDate],
  );

  const getMonthIndex = useCallback(
    (targetDate: Date) => {
      const diffYears = baseDate.getFullYear() - targetDate.getFullYear();
      const diffMonths =
        baseDate.getMonth() - targetDate.getMonth() + diffYears * 12;
      return Math.max(0, TOTAL_MONTHS - 1 - diffMonths);
    },
    [baseDate],
  );

  const toggleViewMode = () => {
    if (viewMode === "day") {
      setViewMode("week");
      const weekIndex = getWeekIndex(currentDate);
      setCurrentWeekIndex(weekIndex);
      setTimeout(
        () => weekPagerRef.current?.setPageWithoutAnimation(weekIndex),
        50,
      );
    } else if (viewMode === "week") {
      setViewMode("month");
      const monthIndex = getMonthIndex(currentDate);
      setCurrentMonthIndex(monthIndex);
      setTimeout(
        () => monthPagerRef.current?.setPageWithoutAnimation(monthIndex),
        50,
      );
    } else {
      setViewMode("day");
      const dayIndex = getDayIndex(currentDate, baseDate);
      setCurrentDayIndex(dayIndex);
      setTimeout(
        () => dayPagerRef.current?.setPageWithoutAnimation(dayIndex),
        50,
      );
    }
  };

  const handleDayPress = useCallback(
    (selectedDate: Date) => {
      setCurrentDate(selectedDate);
      const dayIndex = getDayIndex(selectedDate, baseDate);
      setCurrentDayIndex(dayIndex);
      setViewMode("day");
      setTimeout(
        () => dayPagerRef.current?.setPageWithoutAnimation(dayIndex),
        50,
      );
    },
    [baseDate],
  );

  let displayDate = "";
  if (viewMode === "day") {
    const formattedDate = currentDate.toLocaleDateString("es-ES", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    displayDate =
      formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);
  } else if (viewMode === "week") {
    const monday = getStartOfWeek(currentDate);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const startStr = monday.toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
    });
    const endStr = sunday.toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    displayDate = `Sem. ${startStr} - ${endStr}`;
  } else {
    const str = currentDate.toLocaleDateString("es-ES", {
      month: "long",
      year: "numeric",
    });
    displayDate = str.charAt(0).toUpperCase() + str.slice(1);
  }

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowPicker(false);
    if (selectedDate) {
      const newDate = selectedDate > baseDate ? baseDate : selectedDate;
      setCurrentDate(newDate);
      if (viewMode === "day") {
        const newIndex = getDayIndex(newDate, baseDate);
        setCurrentDayIndex(newIndex);
        dayPagerRef.current?.setPage(newIndex);
      } else if (viewMode === "week") {
        const newIndex = getWeekIndex(newDate);
        setCurrentWeekIndex(newIndex);
        weekPagerRef.current?.setPage(newIndex);
      } else {
        const newIndex = getMonthIndex(newDate);
        setCurrentMonthIndex(newIndex);
        monthPagerRef.current?.setPage(newIndex);
      }
    }
  };

  const dayPages = useMemo(() => Array.from({ length: TOTAL_PAGES }), []);
  const weekPages = useMemo(() => Array.from({ length: TOTAL_WEEKS }), []);
  const monthPages = useMemo(() => Array.from({ length: TOTAL_MONTHS }), []);

  return (
    <SafeAreaView className="flex-1 bg-[#F5E6C4]" edges={["top"]}>
      <View className="flex-row items-center justify-between px-5 py-4 border-b border-[#8B4513]/20 z-10 bg-[#F5E6C4]">
        <Text
          className="text-[#8B4513] font-bold text-xl flex-1 mr-2"
          numberOfLines={1}
        >
          {displayDate}
        </Text>

        <View className="flex-row items-center gap-2">
          <TouchableOpacity
            className="p-2 rounded-full bg-[#8B4513]/10"
            onPress={() => setShowPicker(true)}
            onLongPress={() => handleDayPress(baseDate)}
          >
            <Ionicons name="calendar-outline" size={20} color="#8B4513" />
          </TouchableOpacity>

          <TouchableOpacity
            className="p-2 rounded-full bg-[#8B4513]/10"
            onPress={toggleViewMode}
          >
            <Ionicons
              name={
                viewMode === "day"
                  ? "grid"
                  : viewMode === "week"
                    ? "calendar-sharp"
                    : "document-text"
              }
              size={20}
              color="#8B4513"
            />
          </TouchableOpacity>
        </View>
      </View>

      {showPicker && (
        <DateTimePicker
          value={currentDate}
          mode="date"
          display="spinner"
          maximumDate={baseDate}
          onChange={handleDateChange}
        />
      )}

      {viewMode === "day" && (
        <PagerView
          ref={dayPagerRef}
          style={{ flex: 1 }}
          initialPage={currentDayIndex}
          onPageSelected={(e) => {
            const newIndex = e.nativeEvent.position;
            setCurrentDayIndex(newIndex);

            const diffDays = TOTAL_PAGES - 1 - newIndex;
            const d = new Date(baseDate);
            d.setDate(d.getDate() - diffDays);
            setCurrentDate(d);
          }}
          offscreenPageLimit={1}
        >
          {dayPages.map((_, index) => {
            const isClose = Math.abs(index - currentDayIndex) <= 2;
            const isCurrentPage = index === currentDayIndex;

            return (
              <View key={index} className="flex-1">
                <DiaryPage
                  index={index}
                  isClose={isClose}
                  isCurrentPage={isCurrentPage}
                  baseDate={baseDate}
                  insetsBottom={insets.bottom}
                  lineHeight={lineHeight}
                />
              </View>
            );
          })}
        </PagerView>
      )}

      {viewMode === "week" && (
        <PagerView
          ref={weekPagerRef}
          style={{ flex: 1 }}
          initialPage={currentWeekIndex}
          onPageSelected={(e) => {
            const newIndex = e.nativeEvent.position;
            setCurrentWeekIndex(newIndex);

            if (Math.abs(currentWeekIndex - newIndex) > 0) {
              const diffWeeks = TOTAL_WEEKS - 1 - newIndex;
              const d = getStartOfWeek(baseDate);
              d.setDate(d.getDate() - diffWeeks * 7);
              setCurrentDate(d);
            }
          }}
          offscreenPageLimit={1}
        >
          {weekPages.map((_, index) => {
            const isClose = Math.abs(index - currentWeekIndex) <= 1;

            return (
              <View key={index} className="flex-1">
                <WeeklyPage
                  index={index}
                  isClose={isClose}
                  baseDate={baseDate}
                  onDayPress={handleDayPress}
                  insetsBottom={insets.bottom}
                />
              </View>
            );
          })}
        </PagerView>
      )}

      {viewMode === "month" && (
        <PagerView
          ref={monthPagerRef}
          style={{ flex: 1 }}
          initialPage={currentMonthIndex}
          onPageSelected={(e) => {
            const newIndex = e.nativeEvent.position;
            setCurrentMonthIndex(newIndex);

            if (Math.abs(currentMonthIndex - newIndex) > 0) {
              const diffMonths = TOTAL_MONTHS - 1 - newIndex;
              const d = getStartOfMonth(baseDate);
              d.setMonth(d.getMonth() - diffMonths);
              setCurrentDate(d);
            }
          }}
          offscreenPageLimit={1}
        >
          {monthPages.map((_, index) => {
            const isClose = Math.abs(index - currentMonthIndex) <= 1;

            return (
              <View key={index} className="flex-1">
                <MonthlyPage
                  index={index}
                  isClose={isClose}
                  baseDate={baseDate}
                  onDayPress={handleDayPress}
                  insetsBottom={insets.bottom}
                />
              </View>
            );
          })}
        </PagerView>
      )}

      {viewMode === "day" && (
        <View
          className="absolute right-6 items-center gap-4"
          style={{ bottom: Math.max(insets.bottom, 24) }}
        >
          <TouchableOpacity
            onPress={handleAttachImage}
            className="bg-white w-14 h-14 rounded-full items-center justify-center border border-[#8B4513]/20"
            style={{
              elevation: 4,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.15,
              shadowRadius: 4,
            }}
          >
            <Ionicons name="image-outline" size={24} color="#8B4513" />
          </TouchableOpacity>

          <View
            className="bg-[#8B4513] w-16 h-16 rounded-full items-center justify-center"
            style={{
              elevation: 5,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.25,
              shadowRadius: 6,
            }}
          >
            <Ionicons name="mic" size={28} color="white" />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}
