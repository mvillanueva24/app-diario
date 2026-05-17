import { useDiaryStore } from "@/src/store/useDiaryStore";
import React, { memo } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { getDayIndex, getStartOfWeek, TOTAL_WEEKS } from "../utils/dateHelpers";

export const WeeklyPage = memo(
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
