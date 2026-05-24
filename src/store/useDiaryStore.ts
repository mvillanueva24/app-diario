import { create } from "zustand";
import { supabase } from "../lib/supabase";

interface DiaryState {
  dailyTexts: Record<number, string>;
  lastCursor: { dateKey: number; chunkIndex: number; position: number } | null;
  fetchDiary: () => Promise<void>;
  setDailyText: (index: number, text: string) => Promise<void>;
  appendDailyText: (index: number, textToAppend: string) => Promise<void>;
  setLastCursor: (
    cursor: { dateKey: number; chunkIndex: number; position: number } | null,
  ) => void;
}
const syncTimeouts: Record<number, ReturnType<typeof setTimeout>> = {};

const debouncedSync = (index: number, text: string) => {
  if (syncTimeouts[index]) {
    clearTimeout(syncTimeouts[index]);
  }
  
  syncTimeouts[index] = setTimeout(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: existing } = await supabase.from('diary_entries').select('id').eq('date_index', index).eq('user_id', user.id).single();
      if (existing) {
        await supabase.from('diary_entries').update({ content: text, updated_at: new Date().toISOString() }).eq('id', existing.id);
      } else {
        await supabase.from('diary_entries').insert({ user_id: user.id, date_index: index, content: text });
      }
    } catch (e) {
      console.error("Error syncing diary to Supabase:", e);
    }
  }, 1000); // 1 segundo de debounce
};

export const useDiaryStore = create<DiaryState>((set) => ({
  dailyTexts: {},
  lastCursor: null,
  
  fetchDiary: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data, error } = await supabase.from('diary_entries').select('*').eq('user_id', user.id);
    if (data && !error) {
      const texts: Record<number, string> = {};
      data.forEach(entry => { texts[entry.date_index] = entry.content; });
      set({ dailyTexts: texts });
    }
  },

  setDailyText: async (index, text) => {
    // Optimistic UI update
    set((state) => ({
      ...state,
      dailyTexts: {
        ...state.dailyTexts,
        [index]: text,
      },
    }));

    // Supabase Sync with Debounce
    debouncedSync(index, text);
  },

  appendDailyText: async (index, textToAppend) => {
    let finalContent = "";
    // Optimistic UI update
    set((state) => {
      const currentText = state.dailyTexts[index] || "";
      finalContent = currentText
        ? `${currentText}\n\n${textToAppend}`
        : textToAppend;

      return {
        ...state,
        dailyTexts: {
          ...state.dailyTexts,
          [index]: finalContent,
        },
      };
    });

    // Supabase Sync with Debounce
    debouncedSync(index, finalContent);
  },

  setLastCursor: (cursor) => set({ lastCursor: cursor }),
}));
