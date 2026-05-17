import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

export interface SavedImage {
  id: string;
  uri: string; // Ruta local (o URL mockeada)
  dateAdded: number; // Timestamp
  source: "checklist" | "roadmap" | "diary" | "error"; // De dónde proviene la imagen

  // Metadatos relacionales (opcionales dependiendo del source)
  projectId?: string; // ID del checklist o roadmap al que pertenece
  projectName?: string; // Nombre del checklist o roadmap para la carpeta
  taskId?: string; // ID de la tarea específica que se completó (si aplica)
  diaryDateIndex?: number; // Si viene del diario, a qué "página" o día pertenece
  aspectRatio?: number; // Para mostrar la imagen completa y sin recortes
}

export interface FolderGroup {
  name: string;
  images: SavedImage[];
}

interface GalleryState {
  images: SavedImage[];
  checklistsGroups: Record<string, FolderGroup>;
  roadmapsGroups: Record<string, FolderGroup>;
  addImage: (image: Omit<SavedImage, "id" | "dateAdded">) => string;
  removeImage: (id: string) => void;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

// Datos semilla de prueba para el Diario
const mockImages: SavedImage[] = [
  {
    id: generateId(),
    uri: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=800&q=80", // Comida rica
    dateAdded: Date.now() - 1000 * 60 * 60 * 24 * 2, // hace 2 días
    source: "diary",
    diaryDateIndex: 728,
  },
  {
    id: generateId(),
    uri: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80", // Playa relajante
    dateAdded: Date.now() - 1000 * 60 * 60 * 24 * 3, // hace 3 días
    source: "diary",
    diaryDateIndex: 727,
  },
  {
    id: generateId(),
    uri: "https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=800&q=80", // Montañas
    dateAdded: Date.now() - 1000 * 60 * 60 * 24 * 4, // hace 4 días
    source: "diary",
    diaryDateIndex: 726,
  },
  {
    id: generateId(),
    uri: "https://images.unsplash.com/photo-1601758177266-bc599de87707?w=800&q=80", // Taza de café
    dateAdded: Date.now() - 1000 * 60 * 60 * 24 * 5, // hace 5 días
    source: "diary",
    diaryDateIndex: 725,
  },
];

export const useGalleryStore = create<GalleryState>()(
  immer((set) => ({
    images: mockImages,
    checklistsGroups: {},
    roadmapsGroups: {},
    addImage: (image) => {
      const newId = generateId();
      set((state) => {
        const fullImage: SavedImage = {
          ...image,
          id: newId,
          dateAdded: Date.now(),
        };
        state.images.unshift(fullImage);

        // Agrupación optimizada en diccionarios para lectura O(1) en modales
        if (fullImage.source === "checklist") {
          const pid = fullImage.projectId || "unassigned";
          if (!state.checklistsGroups[pid]) {
            state.checklistsGroups[pid] = {
              name: fullImage.projectName || "Sin Nombre",
              images: [],
            };
          }
          state.checklistsGroups[pid].images.unshift(fullImage);
        } else if (fullImage.source === "roadmap") {
          const pid = fullImage.projectId || "unassigned";
          if (!state.roadmapsGroups[pid]) {
            state.roadmapsGroups[pid] = {
              name: fullImage.projectName || "Sin Nombre",
              images: [],
            };
          }
          state.roadmapsGroups[pid].images.unshift(fullImage);
        }
      });
      return newId;
    },
    removeImage: (id) =>
      set((state) => {
        const idx = state.images.findIndex((img) => img.id === id);
        if (idx !== -1) {
          const img = state.images[idx];
          state.images.splice(idx, 1);

          if (img.source === "checklist") {
            const pid = img.projectId || "unassigned";
            if (state.checklistsGroups[pid]) {
              state.checklistsGroups[pid].images = state.checklistsGroups[
                pid
              ].images.filter((i) => i.id !== id);
            }
          } else if (img.source === "roadmap") {
            const pid = img.projectId || "unassigned";
            if (state.roadmapsGroups[pid]) {
              state.roadmapsGroups[pid].images = state.roadmapsGroups[
                pid
              ].images.filter((i) => i.id !== id);
            }
          }
        }
      }),
  })),
);
