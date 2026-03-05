import Ionicons from "@expo/vector-icons/Ionicons";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { memo, useCallback, useMemo, useRef, useState } from "react";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import PagerView from "react-native-pager-view";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useDiaryStore } from "../../store/useDiaryStore";

const TOTAL_PAGES = 365 * 2; // Últimos 2 años
const TOTAL_WEEKS = Math.ceil(TOTAL_PAGES / 7) + 2;
const TOTAL_MONTHS = 26;

type ViewMode = "day" | "week" | "month";

// Helper functions para cálculo de fechas
const getDayIndex = (targetDate: Date, baseDate: Date) => {
  const target = new Date(targetDate);
  target.setHours(0, 0, 0, 0);
  const base = new Date(baseDate);
  base.setHours(0, 0, 0, 0);
  const diffTime = base.getTime() - target.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, TOTAL_PAGES - 1 - diffDays);
};

const getStartOfWeek = (date: Date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay() || 7;
  if (day !== 1) d.setDate(d.getDate() - (day - 1));
  return d;
};

const getStartOfMonth = (date: Date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(1);
  return d;
};

// Subcomponente memoizado para el modo Día
const DiaryPage = memo(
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
    const currentText = useDiaryStore((state) => state.dailyTexts[index] || "");
    const setDailyText = useDiaryStore((state) => state.setDailyText);

    if (!isClose) {
      return <View className="flex-1 bg-[#F5E6C4]" />;
    }

    const getDateFromIndex = (idx: number) => {
      const diffDays = TOTAL_PAGES - 1 - idx;
      const d = new Date(baseDate);
      d.setDate(d.getDate() - diffDays);
      return d;
    };

    const updateCurrentText = (text: string) => {
      setDailyText(index, text);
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
        <TextInput
          multiline
          value={currentText}
          onChangeText={isCurrentPage ? updateCurrentText : undefined}
          editable={isCurrentPage}
          placeholder={
            index === TOTAL_PAGES - 1
              ? "Querido diario..."
              : `Diario del ${getDateFromIndex(index).toLocaleDateString("es-ES")}...`
          }
          placeholderTextColor="rgba(139, 69, 19, 0.5)"
          className="text-[#3c2f2f] px-5 pt-4 pb-10"
          style={{
            lineHeight: lineHeight,
            fontSize: 18,
            minHeight: "100%",
            textAlignVertical: "top",
          }}
        />
      </ScrollView>
    );
  },
);

// Subcomponente memoizado para el modo Semana
const WeeklyPage = memo(
  ({
    index,
    isClose,
    baseDate,
    onDayPress,
    insetsBottom,
  }: {
    index: number;
    isClose: boolean;
    baseDate: Date;
    onDayPress: (d: Date) => void;
    insetsBottom: number;
  }) => {
    const dailyTexts = useDiaryStore((state) => state.dailyTexts);

    if (!isClose) return <View className="flex-1 bg-[#F5E6C4]" />;

    const baseWeek = getStartOfWeek(baseDate);
    const diffWeeks = TOTAL_WEEKS - 1 - index;
    const startOfWeek = new Date(baseWeek);
    startOfWeek.setDate(startOfWeek.getDate() - diffWeeks * 7);

    const days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(startOfWeek);
      d.setDate(d.getDate() + i);
      return d;
    });

    return (
      <ScrollView
        contentContainerStyle={{
          paddingBottom: insetsBottom + 100,
          padding: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        {days.map((d, i) => {
          const dayIdx = getDayIndex(d, baseDate);
          const text = dailyTexts[dayIdx] || "";
          const isFuture = d > baseDate;

          return (
            <TouchableOpacity
              key={i}
              onPress={() => !isFuture && onDayPress(d)}
              disabled={isFuture}
              activeOpacity={0.7}
              className={`bg-white p-4 rounded-2xl mb-3 shadow-sm border border-[#8B4513]/20 ${
                isFuture ? "opacity-40" : ""
              }`}
            >
              <Text className="font-bold text-[#8B4513] text-lg capitalize mb-1">
                {d.toLocaleDateString("es-ES", {
                  weekday: "long",
                  day: "numeric",
                  month: "short",
                })}
              </Text>
              {text ? (
                <Text
                  className="text-[#3c2f2f] text-sm leading-5"
                  numberOfLines={3}
                >
                  {text}
                </Text>
              ) : (
                <Text className="text-[#8B4513]/50 italic text-sm">
                  Sin entradas para este día
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    );
  },
);

// Subcomponente memoizado para el modo Mes
const MonthlyPage = memo(
  ({
    index,
    isClose,
    baseDate,
    onDayPress,
    insetsBottom,
  }: {
    index: number;
    isClose: boolean;
    baseDate: Date;
    onDayPress: (d: Date) => void;
    insetsBottom: number;
  }) => {
    const dailyTexts = useDiaryStore((state) => state.dailyTexts);

    if (!isClose) return <View className="flex-1 bg-[#F5E6C4]" />;

    const baseMonth = getStartOfMonth(baseDate);
    const diffMonths = TOTAL_MONTHS - 1 - index;
    const targetMonth = new Date(baseMonth);
    targetMonth.setMonth(targetMonth.getMonth() - diffMonths);

    const daysInMonth = new Date(
      targetMonth.getFullYear(),
      targetMonth.getMonth() + 1,
      0,
    ).getDate();
    const firstDayOfMonth =
      new Date(targetMonth.getFullYear(), targetMonth.getMonth(), 1).getDay() ||
      7; // Lunes = 1, Domingo = 7

    const emptyDays = Array.from({ length: firstDayOfMonth - 1 });
    const monthDays = Array.from({ length: daysInMonth }).map((_, i) => {
      const d = new Date(targetMonth);
      d.setDate(i + 1);
      return d;
    });

    const monthName = targetMonth.toLocaleDateString("es-ES", {
      month: "long",
      year: "numeric",
    });

    return (
      <ScrollView
        contentContainerStyle={{
          paddingBottom: insetsBottom + 100,
          padding: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-white rounded-3xl p-5 shadow-sm border border-[#8B4513]/20">
          <Text className="text-[#8B4513] text-xl font-bold capitalize mb-4 text-center">
            {monthName}
          </Text>
          <View className="flex-row mb-4">
            {["L", "M", "X", "J", "V", "S", "D"].map((day, i) => (
              <Text
                key={i}
                className="flex-1 text-center font-bold text-[#8B4513]"
              >
                {day}
              </Text>
            ))}
          </View>
          <View className="flex-row flex-wrap">
            {emptyDays.map((_, i) => (
              <View
                key={`empty-${i}`}
                style={{ width: "14.28%", aspectRatio: 1 }}
              />
            ))}
            {monthDays.map((d, i) => {
              const dayIdx = getDayIndex(d, baseDate);
              const text = dailyTexts[dayIdx] || "";
              const isFuture = d > baseDate;
              const hasText = text.trim().length > 0;

              return (
                <TouchableOpacity
                  key={`day-${i}`}
                  onPress={() => !isFuture && onDayPress(d)}
                  disabled={isFuture}
                  className="items-center justify-center p-1"
                  style={{ width: "14.28%", aspectRatio: 1 }}
                  activeOpacity={0.6}
                >
                  <View
                    className={`w-9 h-9 items-center justify-center rounded-full ${
                      hasText ? "bg-[#8B4513] shadow-sm" : "bg-transparent"
                    } ${isFuture ? "opacity-30" : ""}`}
                  >
                    <Text
                      className={`font-semibold ${
                        hasText ? "text-white" : "text-[#3c2f2f]/80"
                      }`}
                    >
                      {d.getDate()}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>
    );
  },
);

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

  // Formato del display de la cabecera según el ViewMode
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

    // Si la semana está en el mismo mes, mostramos algo simplificado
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

  // Pre-crear los arreglos
  const dayPages = useMemo(() => Array.from({ length: TOTAL_PAGES }), []);
  const weekPages = useMemo(() => Array.from({ length: TOTAL_WEEKS }), []);
  const monthPages = useMemo(() => Array.from({ length: TOTAL_MONTHS }), []);

  return (
    <SafeAreaView className="flex-1 bg-[#F5E6C4]" edges={["top"]}>
      {/* Custom Header */}
      <View className="flex-row items-center justify-between px-5 py-4 border-b border-[#8B4513]/20 z-10 bg-[#F5E6C4]">
        {/* Dynamic Title */}
        <Text
          className="text-[#8B4513] font-bold text-xl flex-1 mr-2"
          numberOfLines={1}
        >
          {displayDate}
        </Text>

        {/* Action Buttons */}
        <View className="flex-row items-center gap-2">
          {/* Calendar Picker Button */}
          <TouchableOpacity
            className="p-2 rounded-full bg-[#8B4513]/10"
            onPress={() => setShowPicker(true)}
            onLongPress={() => handleDayPress(baseDate)}
          >
            <Ionicons name="calendar-outline" size={20} color="#8B4513" />
          </TouchableOpacity>

          {/* View Mode Toggle */}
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

      {/* Solo renderiza el PagerView activo */}
      {viewMode === "day" && (
        <PagerView
          ref={dayPagerRef}
          style={{ flex: 1 }}
          initialPage={currentDayIndex}
          onPageSelected={(e) => {
            const newIndex = e.nativeEvent.position;
            setCurrentDayIndex(newIndex);

            // Recalcular currentDate basado en el índice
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

            // Only update the displayDate but do not overwrite the exact currentDate unless necessary.
            // When swiping, we set the date to the Monday of that new week to keep it consistent.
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

            // Similar logic: when swiping to a new month, default to the 1st of that month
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

      {/* Floating Action Button (FAB) - Diseño únicamente */}
      {viewMode === "day" && (
        <View
          className="absolute bg-[#8B4513] w-16 h-16 rounded-full items-center justify-center"
          style={{
            right: 24,
            bottom: Math.max(insets.bottom, 24),
            elevation: 5,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 6,
          }}
        >
          <Ionicons name="mic" size={28} color="white" />
        </View>
      )}
    </SafeAreaView>
  );
}
