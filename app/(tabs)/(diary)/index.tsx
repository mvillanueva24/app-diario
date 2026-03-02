import Ionicons from "@expo/vector-icons/Ionicons";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useEffect, useRef, useState } from "react";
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

// Import Voice module
import Voice, {
  SpeechErrorEvent,
  SpeechResultsEvent,
} from "@react-native-voice/voice";

const TOTAL_PAGES = 365 * 2; // Últimos 2 años para no sobrecargar el PagerView

export default function DiaryScreen() {
  const insets = useSafeAreaInsets();
  const lineHeight = 28;
  const pagerRef = useRef<PagerView>(null);

  // Guardar la fecha base exacta (hoy, medianoche) para cálculos precisos
  const [baseDate] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const [currentDate, setCurrentDate] = useState(baseDate);
  const [currentIndex, setCurrentIndex] = useState(TOTAL_PAGES - 1);
  const [showPicker, setShowPicker] = useState(false);

  // Estados para la escritura
  const [dailyTexts, setDailyTexts] = useState<Record<number, string>>({});

  // Estados para voz
  const [isListening, setIsListening] = useState(false);
  const [partialResult, setPartialResult] = useState("");

  useEffect(() => {
    // Configuración de los eventos de voz
    Voice.onSpeechStart = () => setIsListening(true);
    Voice.onSpeechEnd = () => setIsListening(false);
    Voice.onSpeechError = (e: SpeechErrorEvent) => {
      console.log("Error de reconocimiento:", e.error);
      setIsListening(false);
    };
    Voice.onSpeechResults = (e: SpeechResultsEvent) => {
      if (e.value && e.value[0]) {
        // Al terminar, agregamos el texto al día actual
        setDailyTexts((prev) => ({
          ...prev,
          [currentIndex]:
            (prev[currentIndex] ? prev[currentIndex] + " " : "") + e.value![0],
        }));
        setPartialResult("");
      }
    };
    Voice.onSpeechPartialResults = (e: SpeechResultsEvent) => {
      if (e.value && e.value[0]) {
        setPartialResult(e.value[0]);
      }
    };

    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, [currentIndex]); // Añadimos currentIndex para que se guarde en la página actual

  const handleVoicePress = async () => {
    if (isListening) {
      await Voice.stop();
      setIsListening(false);
    } else {
      setPartialResult("");
      try {
        await Voice.start("es-ES"); // Español
      } catch (e) {
        console.error(e);
      }
    }
  };

  const updateCurrentText = (text: string) => {
    setDailyTexts((prev) => ({
      ...prev,
      [currentIndex]: text,
    }));
  };

  const getPageIndex = (date: Date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const diffTime = baseDate.getTime() - d.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, TOTAL_PAGES - 1 - diffDays);
  };

  const getDateFromIndex = (index: number) => {
    const diffDays = TOTAL_PAGES - 1 - index;
    const d = new Date(baseDate);
    d.setDate(d.getDate() - diffDays);
    return d;
  };

  const options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  const formattedDate = currentDate.toLocaleDateString("es-ES", options);
  const displayDate =
    formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowPicker(false);
    if (selectedDate) {
      const newDate = selectedDate > baseDate ? baseDate : selectedDate;
      setCurrentDate(newDate);
      const newIndex = getPageIndex(newDate);
      setCurrentIndex(newIndex);
      pagerRef.current?.setPage(newIndex);
    }
  };

  const pages = Array.from({ length: TOTAL_PAGES });

  return (
    <SafeAreaView className="flex-1 bg-[#F5E6C4]" edges={["top"]}>
      {/* Custom Header */}
      <View className="flex-row items-center justify-between px-5 py-4 border-b border-[#8B4513]/20 z-10 bg-[#F5E6C4]">
        <TouchableOpacity
          className="flex-row items-center gap-3"
          onPress={() => setShowPicker(true)}
        >
          <Ionicons name="calendar-outline" size={24} color="#8B4513" />
          <Text className="text-[#8B4513] font-semibold text-lg">
            {displayDate}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity className="p-2 rounded-full bg-[#8B4513]/10">
          <Ionicons name="grid" size={20} color="#8B4513" />
        </TouchableOpacity>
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

      <PagerView
        ref={pagerRef}
        style={{ flex: 1 }}
        initialPage={TOTAL_PAGES - 1}
        onPageSelected={(e) => {
          const newIndex = e.nativeEvent.position;
          setCurrentIndex(newIndex);
          setCurrentDate(getDateFromIndex(newIndex));
        }}
      >
        {pages.map((_, index) => {
          const isClose = Math.abs(index - currentIndex) <= 2;
          const isCurrentPage = index === currentIndex;

          const currentText = dailyTexts[index] || "";
          // Si estamos en la página actual y se está dictando, mostramos en vivo lo que se dice
          const displayText =
            isCurrentPage && isListening && partialResult !== ""
              ? currentText + (currentText ? " " : "") + partialResult + "..."
              : currentText;

          return (
            <View key={index} className="flex-1">
              {isClose ? (
                <ScrollView
                  className="flex-1"
                  contentContainerStyle={{
                    paddingBottom: insets.bottom + 100,
                    minHeight: "100%",
                  }}
                  keyboardShouldPersistTaps="handled"
                >
                  <TextInput
                    multiline
                    value={displayText}
                    onChangeText={isCurrentPage ? updateCurrentText : undefined}
                    editable={isCurrentPage} // Test mode: allowing editing old ones too if we wanted, but now bounded by isCurrentPage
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
              ) : (
                <View className="flex-1 bg-[#F5E6C4]" />
              )}
            </View>
          );
        })}
      </PagerView>

      {/* Floating Action Button (FAB) */}
      <TouchableOpacity
        onPress={handleVoicePress}
        className={`absolute w-16 h-16 rounded-full items-center justify-center ${isListening ? "bg-red-600" : "bg-[#8B4513]"}`}
        style={{
          right: 24,
          bottom: Math.max(insets.bottom, 24),
          boxShadow: isListening
            ? "0 0 15px rgba(220, 38, 38, 0.8)"
            : "0 4px 6px rgba(0, 0, 0, 0.25)",
        }}
      >
        <Ionicons
          name={isListening ? "mic-off" : "mic"}
          size={28}
          color="white"
        />
      </TouchableOpacity>
    </SafeAreaView>
  );
}
