import { create } from "zustand";
import { supabase } from "../lib/supabase";

export interface UserProfile {
  name: string;
  age: string;
  registeredAt: number;
}

interface UserState {
  profile: UserProfile;
  fetchProfile: () => Promise<void>;
  updateProfile: (name: string, age: string) => Promise<void>;
}

export const useUserStore = create<UserState>((set) => ({
  profile: {
    name: "Estudiante", // Valor por defecto
    age: "25",
    registeredAt: Date.now(), // Simular registro hoy
  },
  fetchProfile: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (data && !error) {
      set({
        profile: {
          name: data.name,
          age: data.age || "25",
          registeredAt: new Date(data.created_at).getTime()
        }
      });
    }
  },
  updateProfile: async (name, age) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Optimistic UI update
    set((state) => ({
      profile: { ...state.profile, name, age },
    }));

    const { error } = await supabase.from('profiles').update({ name, age }).eq('id', user.id);
    if (error) {
      console.error("Error updating profile in Supabase:", error);
    }
  },
}));
