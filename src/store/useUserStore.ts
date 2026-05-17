import { create } from "zustand";

export interface UserProfile {
  name: string;
  age: string;
  registeredAt: number;
}

interface UserState {
  profile: UserProfile;
  updateProfile: (name: string, age: string) => void;
}

export const useUserStore = create<UserState>((set) => ({
  profile: {
    name: "Estudiante", // Valor por defecto
    age: "25",
    registeredAt: Date.now(), // Simular registro hoy
  },
  updateProfile: (name, age) =>
    set((state) => ({
      profile: { ...state.profile, name, age },
    })),
}));
