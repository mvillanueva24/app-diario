import { create } from "zustand";

interface DiaryState {
  dailyTexts: Record<number, string>;
  lastCursor: { index: number; chunkIndex: number; position: number } | null;
  setDailyText: (index: number, text: string) => void;
  appendDailyText: (index: number, textToAppend: string) => void;
  setLastCursor: (
    cursor: { index: number; chunkIndex: number; position: number } | null,
  ) => void;
}

export const useDiaryStore = create<DiaryState>((set) => ({
  dailyTexts: {},
  lastCursor: null,
  setDailyText: (index, text) =>
    set((state) => ({
      ...state,
      dailyTexts: {
        ...state.dailyTexts,
        [index]: text,
      },
    })),
  appendDailyText: (index, textToAppend) =>
    set((state) => {
      const currentText = state.dailyTexts[index] || "";
      const newText = currentText
        ? `${currentText}\n\n${textToAppend}`
        : textToAppend;

      return {
        ...state,
        dailyTexts: {
          ...state.dailyTexts,
          [index]: newText,
        },
      };
    }),
  setLastCursor: (cursor) => set({ lastCursor: cursor }),
}));
