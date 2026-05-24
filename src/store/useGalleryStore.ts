import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { supabase } from "../lib/supabase";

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
  fetchGallery: () => Promise<void>;
  addImage: (image: Omit<SavedImage, "id" | "dateAdded">) => Promise<string | undefined>;
  removeImage: (id: string) => Promise<void>;
}

export const useGalleryStore = create<GalleryState>()(
  immer((set) => ({
    images: [],
    checklistsGroups: {},
    roadmapsGroups: {},
    
    fetchGallery: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data, error } = await supabase
        .from('gallery_images')
        .select('*')
        .eq('user_id', user.id)
        .order('date_added', { ascending: false });

      if (data && !error) {
        set((state) => {
          state.images = [];
          state.checklistsGroups = {};
          state.roadmapsGroups = {};

          data.forEach(item => {
            const fullImage: SavedImage = {
              id: item.id,
              uri: item.uri,
              dateAdded: new Date(item.date_added).getTime(),
              source: item.source as any,
              projectId: item.project_id || undefined,
              projectName: item.project_name || undefined,
              taskId: item.task_id || undefined,
              diaryDateIndex: item.diary_date_index || undefined,
              aspectRatio: item.aspect_ratio || undefined
            };
            
            state.images.push(fullImage);

            if (fullImage.source === "checklist") {
              const pid = fullImage.projectId || "unassigned";
              if (!state.checklistsGroups[pid]) {
                state.checklistsGroups[pid] = {
                  name: fullImage.projectName || "Sin Nombre",
                  images: [],
                };
              }
              state.checklistsGroups[pid].images.push(fullImage);
            } else if (fullImage.source === "roadmap") {
              const pid = fullImage.projectId || "unassigned";
              if (!state.roadmapsGroups[pid]) {
                state.roadmapsGroups[pid] = {
                  name: fullImage.projectName || "Sin Nombre",
                  images: [],
                };
              }
              state.roadmapsGroups[pid].images.push(fullImage);
            }
          });
        });
      }
    },

    addImage: async (image) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return undefined;
      
      const { data, error } = await supabase.from('gallery_images').insert({
        user_id: user.id,
        uri: image.uri,
        source: image.source,
        project_id: image.projectId,
        project_name: image.projectName,
        task_id: image.taskId,
        diary_date_index: image.diaryDateIndex,
        aspect_ratio: image.aspectRatio,
        date_added: new Date().toISOString()
      }).select().single();

      if (error || !data) {
        console.error("Error adding image to Supabase", error);
        return undefined;
      }

      const fullImage: SavedImage = {
        id: data.id,
        uri: data.uri,
        dateAdded: new Date(data.date_added).getTime(),
        source: data.source as any,
        projectId: data.project_id || undefined,
        projectName: data.project_name || undefined,
        taskId: data.task_id || undefined,
        diaryDateIndex: data.diary_date_index || undefined,
        aspectRatio: data.aspect_ratio || undefined
      };

      set((state) => {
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
      return fullImage.id;
    },

    removeImage: async (id) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      // Optimistic UI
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
      });

      const { error } = await supabase.from('gallery_images').delete().eq('id', id).eq('user_id', user.id);
      if (error) {
         console.error("Error deleting image from Supabase", error);
      }
    },
  })),
);
