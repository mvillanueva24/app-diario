import { create } from "zustand";

interface DiaryState {
  dailyTexts: Record<number, string>;
  setDailyText: (index: number, text: string) => void;
  appendDailyText: (index: number, textToAppend: string) => void;
}

export const useDiaryStore = create<DiaryState>((set) => ({
  dailyTexts: {},
  setDailyText: (index, text) =>
    set((state) => ({
      dailyTexts: {
        ...state.dailyTexts,
        [index]: text,
      },
    })),
  appendDailyText: (index, textToAppend) =>
    set((state) => {
      const currentText = state.dailyTexts[index] || "";
      // Si ya hay texto, agregamos un salto de línea antes de la nueva observación
      const newText = currentText
        ? `${currentText}\n\n${textToAppend}`
        : textToAppend;

      return {
        dailyTexts: {
          ...state.dailyTexts,
          [index]: newText,
        },
      };
    }),
}));
