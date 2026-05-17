import { useDiaryStore } from "@/src/store/useDiaryStore";
import React, { memo } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import {
  getDayIndex,
  getStartOfMonth,
  TOTAL_MONTHS,
} from "../utils/dateHelpers";

export const MonthlyPage = memo(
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
