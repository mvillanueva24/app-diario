import { create } from "zustand";

export type ImageSource = "diary" | "checklist" | "roadmap";

export interface SavedImage {
  id: string;
  uri: string; // Ruta local (o URL mockeada)
  dateAdded: number; // Timestamp
  source: ImageSource; // De dónde viene la imagen

  // Metadatos relacionales (opcionales dependiendo del source)
  projectId?: string; // ID del checklist o roadmap al que pertenece
  projectName?: string; // Nombre del checklist o roadmap para la carpeta
  taskId?: string; // ID de la tarea específica que se completó (si aplica)
  diaryDateIndex?: number; // Si viene del diario, a qué "página" o día pertenece
}

interface GalleryState {
  images: SavedImage[];
  addImage: (image: Omit<SavedImage, "id" | "dateAdded">) => void;
  removeImage: (id: string) => void;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

// Datos semilla de prueba para el Diario
const mockImages: SavedImage[] = [
  {
    id: generateId(),
    uri: "https://images.unsplash.com/photo-1517849845537-4d257902454a?w=800&q=80", // Perrito lindo
    dateAdded: Date.now() - 1000 * 60 * 60 * 24 * 1, // hace 1 día
    source: "diary",
    diaryDateIndex: 729,
  },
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

export const useGalleryStore = create<GalleryState>((set) => ({
  images: mockImages,
  addImage: (image) =>
    set((state) => ({
      images: [
        {
          ...image,
          id: generateId(),
          dateAdded: Date.now(),
        },
        ...state.images,
      ],
    })),
  removeImage: (id) =>
    set((state) => ({
      images: state.images.filter((img) => img.id !== id),
    })),
}));
