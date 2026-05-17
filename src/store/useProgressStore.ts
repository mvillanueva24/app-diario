import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

export interface CustomTask {
  id: string;
  name: string;
  completed: boolean;
}

export interface ErrorItem {
  id: string;
  title: string;
  learning?: string;
  resolved: boolean;
  dateCreated: number;
}

export interface Checklist {
  id: string;
  name: string;
  tasks: CustomTask[];
}

export interface RoadmapNode {
  id: string;
  title: string;
  description: string;
  x: number;
  y: number;
  completed: boolean;
  checklist: CustomTask[];
  parentId?: string | null;
}

export interface Roadmap {
  id: string;
  name: string;
  nodes: RoadmapNode[];
}

interface ProgressState {
  checklists: Checklist[];
  roadmaps: Roadmap[];

  // Acciones Checklists
  createChecklist: (name: string) => string;
  editChecklist: (id: string, name: string) => void;
  deleteChecklist: (id: string) => void;
  addTaskToChecklist: (checklistId: string, taskName: string) => void;
  editTaskInChecklist: (checklistId: string, taskId: string, name: string) => void;
  deleteTaskFromChecklist: (checklistId: string, taskId: string) => void;
  toggleTaskInChecklist: (
    checklistId: string,
    taskId: string,
    forceStatus?: boolean,
  ) => void;

  // Acciones Roadmaps
  createRoadmap: (name: string) => string;
  editRoadmap: (id: string, name: string) => void;
  deleteRoadmap: (id: string) => void;
  toggleNodeInRoadmap: (
    roadmapId: string,
    nodeId: string,
    forceStatus?: boolean,
  ) => void;
  addNodeToRoadmap: (
    roadmapId: string,
    parentNodeId: string,
    taskData: { title: string; description: string },
  ) => void;
  editNodeInRoadmap: (
    roadmapId: string,
    nodeId: string,
    title: string,
    description: string,
  ) => void;
  deleteNodeFromRoadmap: (roadmapId: string, nodeId: string) => void;
  addTaskToRoadmapNode: (
    roadmapId: string,
    nodeId: string,
    taskName: string,
  ) => void;
  editTaskInRoadmapNode: (
    roadmapId: string,
    nodeId: string,
    taskId: string,
    name: string,
  ) => void;
  deleteTaskFromRoadmapNode: (
    roadmapId: string,
    nodeId: string,
    taskId: string,
  ) => void;
  toggleTaskInRoadmapNode: (
    roadmapId: string,
    nodeId: string,
    taskId: string,
    forceStatus?: boolean,
  ) => void;

  // Acciones Errores
  errorLog: ErrorItem[];
  logError: (title: string) => void;
  editError: (id: string, title: string) => void;
  deleteError: (id: string) => void;
  resolveError: (id: string, learning: string) => void;
}

export const useProgressStore = create<ProgressState>()(
  immer((set, get) => ({
    checklists: [],
    roadmaps: [],
    errorLog: [
      {
        id: "err-1",
        title: "No validé los datos del formulario de registro",
        resolved: false,
        dateCreated: Date.now() - 1000 * 60 * 60 * 24 * 2,
      },
      {
        id: "err-2",
        title: "Olvidé manejar el estado de carga (loading) en el botón",
        resolved: false,
        dateCreated: Date.now() - 1000 * 60 * 60 * 24 * 1,
      },
      {
        id: "err-3",
        title: "Hice fetch dentro de un useEffect sin dependencias correctas",
        resolved: false,
        dateCreated: Date.now(),
      },
    ],

    logError: (title) => {
      set((state) => {
        state.errorLog.unshift({
          id: Date.now().toString(),
          title,
          resolved: false,
          dateCreated: Date.now(),
        });
      });
    },

    editError: (id, title) => {
      set((state) => {
        const error = state.errorLog.find((err) => err.id === id);
        if (error) {
          error.title = title;
        }
      });
    },

    deleteError: (id) => {
      set((state) => {
        state.errorLog = state.errorLog.filter((err) => err.id !== id);
      });
    },

    resolveError: (id, learning) => {
      set((state) => {
        const error = state.errorLog.find((err) => err.id === id);
        if (error) {
          error.resolved = true;
          error.learning = learning;
        }
      });
    },

    createChecklist: (name) => {
      const newId = Date.now().toString();
      set((state) => {
        state.checklists.push({ id: newId, name, tasks: [] });
      });
      return newId;
    },

    editChecklist: (id, name) => {
      set((state) => {
        const checklist = state.checklists.find((c) => c.id === id);
        if (checklist) {
          checklist.name = name;
        }
      });
    },

    deleteChecklist: (id) => {
      set((state) => {
        state.checklists = state.checklists.filter((c) => c.id !== id);
      });
    },

    addTaskToChecklist: (checklistId, taskName) => {
      set((state) => {
        const checklist = state.checklists.find((c) => c.id === checklistId);
        if (checklist) {
          checklist.tasks.unshift({
            id: Date.now().toString(),
            name: taskName,
            completed: false,
          });
        }
      });
    },

    editTaskInChecklist: (checklistId, taskId, name) => {
      set((state) => {
        const checklist = state.checklists.find((c) => c.id === checklistId);
        if (checklist) {
          const task = checklist.tasks.find((t) => t.id === taskId);
          if (task) {
            task.name = name;
          }
        }
      });
    },

    deleteTaskFromChecklist: (checklistId, taskId) => {
      set((state) => {
        const checklist = state.checklists.find((c) => c.id === checklistId);
        if (checklist) {
          checklist.tasks = checklist.tasks.filter((t) => t.id !== taskId);
        }
      });
    },

    toggleTaskInChecklist: (checklistId, taskId, forceStatus) => {
      set((state) => {
        const checklist = state.checklists.find((c) => c.id === checklistId);
        if (checklist) {
          const task = checklist.tasks.find((t) => t.id === taskId);
          if (task) {
            task.completed =
              forceStatus !== undefined ? forceStatus : !task.completed;
          }
        }
      });
    },

    createRoadmap: (name) => {
      const newId = Date.now().toString();
      const defaultNodes: RoadmapNode[] = [
        {
          id: Date.now().toString(),
          title: name,
          description: "Nodo principal",
          x: 1000,
          y: 150,
          completed: false,
          checklist: [],
          parentId: null,
        },
      ];

      set((state) => {
        state.roadmaps.push({ id: newId, name, nodes: defaultNodes });
      });
      return newId;
    },

    editRoadmap: (id, name) => {
      set((state) => {
        const roadmap = state.roadmaps.find((r) => r.id === id);
        if (roadmap) {
          roadmap.name = name;
        }
      });
    },

    deleteRoadmap: (id) => {
      set((state) => {
        state.roadmaps = state.roadmaps.filter((r) => r.id !== id);
      });
    },

    addNodeToRoadmap: (roadmapId, parentNodeId, taskData) => {
      set((state) => {
        const roadmap = state.roadmaps.find((r: any) => r.id === roadmapId);
        if (roadmap) {
          const parentNode = roadmap.nodes.find((n: any) => n.id === parentNodeId);
          if (!parentNode) return;

          roadmap.nodes.push({
            id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
            title: taskData.title,
            description: taskData.description,
            x: parentNode.x,
            y: parentNode.y + 150,
            completed: false,
            checklist: [],
            parentId: parentNodeId,
          });

          // ===================================
          // Algoritmo de Jerarquía Anti-Solapamiento
          // ===================================
          const nodes = roadmap.nodes;
          const root = nodes.find((n: any) => !n.parentId);
          if (!root) return;

          const NODE_SPACING_X = 180;
          const NODE_SPACING_Y = 150;

          // 1. Calcular el ancho requerido por cada subárbol
          const subtreeWidths: Record<string, number> = {};
          const calculateWidths = (nodeId: string): number => {
            const children = nodes.filter((n: any) => n.parentId === nodeId);
            if (children.length === 0) {
              subtreeWidths[nodeId] = NODE_SPACING_X;
              return NODE_SPACING_X;
            }
            let totalW = 0;
            for (const child of children) {
              totalW += calculateWidths(child.id);
            }
            subtreeWidths[nodeId] = totalW;
            return totalW;
          };

          calculateWidths(root.id);

          // 2. Posicionar equitativamente partiendo del tope y dividiendo espacio asignado
          const positionNodes = (nodeId: string, startX: number, y: number) => {
            const children = nodes.filter((n: any) => n.parentId === nodeId);
            let currentX = startX;
            for (const child of children) {
              const childWidth = subtreeWidths[child.id];
              const childRef = nodes.find((n: any) => n.id === child.id);
              if (childRef) {
                // Centramos cada hijo en la porción de ancho asignada
                childRef.x = currentX + childWidth / 2;
                childRef.y = y + NODE_SPACING_Y;
                positionNodes(child.id, currentX, childRef.y);
              }
              currentX += childWidth;
            }
          };

          root.x = 1000; // Raiz Inamovible
          root.y = 150;
          
          const rootWidth = subtreeWidths[root.id] || NODE_SPACING_X;
          const startXGlobal = root.x - rootWidth / 2;
          positionNodes(root.id, startXGlobal, root.y);
        }
      });
    },

    editNodeInRoadmap: (roadmapId, nodeId, title, description) => {
      set((state) => {
        const roadmap = state.roadmaps.find((r) => r.id === roadmapId);
        if (roadmap) {
          const node = roadmap.nodes.find((n) => n.id === nodeId);
          if (node) {
            node.title = title;
            node.description = description;
          }
        }
      });
    },

    deleteNodeFromRoadmap: (roadmapId, nodeId) => {
      set((state) => {
        const roadmap = state.roadmaps.find((r) => r.id === roadmapId);
        if (roadmap) {
          // Recursive function to find all children IDs
          const getDescendantIds = (parentId: string): string[] => {
            const children = roadmap.nodes.filter((n) => n.parentId === parentId);
            let ids = children.map((c) => c.id);
            for (const child of children) {
              ids = ids.concat(getDescendantIds(child.id));
            }
            return ids;
          };

          const idsToDelete = [nodeId, ...getDescendantIds(nodeId)];
          roadmap.nodes = roadmap.nodes.filter((n) => !idsToDelete.includes(n.id));
        }
      });
    },

    toggleNodeInRoadmap: (roadmapId, nodeId, forceStatus) => {
      set((state) => {
        const roadmap = state.roadmaps.find((r) => r.id === roadmapId);
        if (roadmap) {
          const node = roadmap.nodes.find((n) => n.id === nodeId);
          if (node) {
            node.completed =
              forceStatus !== undefined ? forceStatus : !node.completed;
          }
        }
      });
    },

    addTaskToRoadmapNode: (roadmapId, nodeId, taskName) => {
      set((state) => {
        const roadmap = state.roadmaps.find((r) => r.id === roadmapId);
        if (roadmap) {
          const node = roadmap.nodes.find((n) => n.id === nodeId);
          if (node) {
            node.checklist.unshift({
              id: Date.now().toString(),
              name: taskName,
              completed: false,
            });
            node.completed = false;
          }
        }
      });
    },

    editTaskInRoadmapNode: (roadmapId, nodeId, taskId, name) => {
      set((state) => {
        const roadmap = state.roadmaps.find((r) => r.id === roadmapId);
        if (roadmap) {
          const node = roadmap.nodes.find((n) => n.id === nodeId);
          if (node) {
            const task = node.checklist.find((t) => t.id === taskId);
            if (task) {
              task.name = name;
            }
          }
        }
      });
    },

    deleteTaskFromRoadmapNode: (roadmapId, nodeId, taskId) => {
      set((state) => {
        const roadmap = state.roadmaps.find((r) => r.id === roadmapId);
        if (roadmap) {
          const node = roadmap.nodes.find((n) => n.id === nodeId);
          if (node) {
            node.checklist = node.checklist.filter((t) => t.id !== taskId);
            
            // Re-evaluate node completion state
            const allCompleted =
              node.checklist.length > 0 &&
              node.checklist.every((t) => t.completed);
            node.completed = allCompleted;
          }
        }
      });
    },

    toggleTaskInRoadmapNode: (roadmapId, nodeId, taskId, forceStatus) => {
      set((state) => {
        const roadmap = state.roadmaps.find((r) => r.id === roadmapId);
        if (roadmap) {
          const node = roadmap.nodes.find((n) => n.id === nodeId);
          if (node) {
            const task = node.checklist.find((t) => t.id === taskId);
            if (task) {
              task.completed =
                forceStatus !== undefined ? forceStatus : !task.completed;
            }

            // Auto-complete node if all items are completed
            const allCompleted =
              node.checklist.length > 0 &&
              node.checklist.every((t) => t.completed);
            node.completed = allCompleted;
          }
        }
      });
    },
  })),
);
