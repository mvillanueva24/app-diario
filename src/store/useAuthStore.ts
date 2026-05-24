import { Session, User } from "@supabase/supabase-js";
import { create } from "zustand";
import { supabase } from "../lib/supabase";
import { useUserStore } from "./useUserStore";
import { useDiaryStore } from "./useDiaryStore";
import { useGalleryStore } from "./useGalleryStore";
import { useProgressStore } from "./useProgressStore";

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;

  // Actions
  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (
    email: string,
    password: string,
    name: string,
    age: string
  ) => Promise<string | null>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  session: null,
  isLoading: true,

  initialize: async () => {
    // Get current session
    const {
      data: { session },
    } = await supabase.auth.getSession();
    set({ session, user: session?.user ?? null, isLoading: false });

    const fetchAll = () => {
      useUserStore.getState().fetchProfile();
      useDiaryStore.getState().fetchDiary();
      useGalleryStore.getState().fetchGallery();
      useProgressStore.getState().fetchProgress();
    };

    if (session?.user) {
      fetchAll();
    }

    // Listen for auth changes
    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, user: session?.user ?? null });
      if (session?.user) {
        fetchAll();
      }
    });
  },

  signIn: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return error?.message ?? null;
  },

  signUp: async (email, password, name, age) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, age } },
    });
    if (error) return error.message;

    // Update profile with age (trigger handles name)
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase
        .from("profiles")
        .update({ name, age })
        .eq("id", user.id);
    }
    return null;
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null, session: null });
  },
}));
