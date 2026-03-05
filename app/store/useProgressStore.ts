import { create } from "zustand";

export interface CustomTask {
  id: string;
  name: string;
  completed: boolean;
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
  addTaskToChecklist: (checklistId: string, taskName: string) => void;
  toggleTaskInChecklist: (
    checklistId: string,
    taskId: string,
    forceStatus?: boolean,
  ) => void;

  // Acciones Roadmaps
  createRoadmap: (name: string) => string;
  toggleNodeInRoadmap: (
    roadmapId: string,
    nodeId: string,
    forceStatus?: boolean,
  ) => void;
  addTaskToRoadmapNode: (
    roadmapId: string,
    nodeId: string,
    taskName: string,
  ) => void;
  toggleTaskInRoadmapNode: (
    roadmapId: string,
    nodeId: string,
    taskId: string,
    forceStatus?: boolean,
  ) => void;
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  checklists: [],
  roadmaps: [],

  createChecklist: (name) => {
    const newId = Date.now().toString();
    set((state) => ({
      checklists: [...state.checklists, { id: newId, name, tasks: [] }],
    }));
    return newId;
  },

  addTaskToChecklist: (checklistId, taskName) => {
    set((state) => ({
      checklists: state.checklists.map((list) => {
        if (list.id === checklistId) {
          return {
            ...list,
            tasks: [
              { id: Date.now().toString(), name: taskName, completed: false },
              ...list.tasks,
            ],
          };
        }
        return list;
      }),
    }));
  },

  toggleTaskInChecklist: (checklistId, taskId, forceStatus) => {
    set((state) => ({
      checklists: state.checklists.map((list) => {
        if (list.id === checklistId) {
          return {
            ...list,
            tasks: list.tasks.map((task) => {
              if (task.id === taskId) {
                return {
                  ...task,
                  completed:
                    forceStatus !== undefined ? forceStatus : !task.completed,
                };
              }
              return task;
            }),
          };
        }
        return list;
      }),
    }));
  },

  createRoadmap: (name) => {
    const newId = Date.now().toString();
    // Creamos un blueprint base por defecto más espaciado
    const defaultNodes: RoadmapNode[] = [
      {
        id: "1",
        title: "Fundamentos",
        description: "Bases clave",
        x: 150,
        y: 80,
        completed: false,
        checklist: [],
      },
      {
        id: "2",
        title: "Crecimiento",
        description: "Siguientes pasos",
        x: 90,
        y: 260,
        completed: false,
        checklist: [],
      },
      {
        id: "3",
        title: "Práctica",
        description: "Proyectos",
        x: 280,
        y: 350,
        completed: false,
        checklist: [],
      },
      {
        id: "4",
        title: "Dominio",
        description: "Avanzado",
        x: 180,
        y: 520,
        completed: false,
        checklist: [],
      },
    ];

    set((state) => ({
      roadmaps: [...state.roadmaps, { id: newId, name, nodes: defaultNodes }],
    }));
    return newId;
  },

  toggleNodeInRoadmap: (roadmapId, nodeId, forceStatus) => {
    set((state) => ({
      roadmaps: state.roadmaps.map((r) => {
        if (r.id === roadmapId) {
          return {
            ...r,
            nodes: r.nodes.map((n) => {
              if (n.id === nodeId) {
                return {
                  ...n,
                  completed:
                    forceStatus !== undefined ? forceStatus : !n.completed,
                };
              }
              return n;
            }),
          };
        }
        return r;
      }),
    }));
  },

  addTaskToRoadmapNode: (roadmapId, nodeId, taskName) => {
    set((state) => ({
      roadmaps: state.roadmaps.map((roadmap) => {
        if (roadmap.id === roadmapId) {
          return {
            ...roadmap,
            nodes: roadmap.nodes.map((node) => {
              if (node.id === nodeId) {
                return {
                  ...node,
                  checklist: [
                    {
                      id: Date.now().toString(),
                      name: taskName,
                      completed: false,
                    },
                    ...node.checklist,
                  ],
                };
              }
              return node;
            }),
          };
        }
        return roadmap;
      }),
    }));
  },

  toggleTaskInRoadmapNode: (roadmapId, nodeId, taskId, forceStatus) => {
    set((state) => ({
      roadmaps: state.roadmaps.map((roadmap) => {
        if (roadmap.id === roadmapId) {
          return {
            ...roadmap,
            nodes: roadmap.nodes.map((node) => {
              if (node.id === nodeId) {
                const updatedChecklist = node.checklist.map((task) => {
                  if (task.id === taskId) {
                    return {
                      ...task,
                      completed:
                        forceStatus !== undefined
                          ? forceStatus
                          : !task.completed,
                    };
                  }
                  return task;
                });

                // Auto-complete node if all items are completed
                const allCompleted =
                  updatedChecklist.length > 0 &&
                  updatedChecklist.every((t) => t.completed);

                return {
                  ...node,
                  checklist: updatedChecklist,
                  completed: allCompleted, // Marcar nodo si todo está OK
                };
              }
              return node;
            }),
          };
        }
        return roadmap;
      }),
    }));
  },
}));
