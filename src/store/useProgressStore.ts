import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { supabase } from "../lib/supabase";

export interface CustomTask {
  id: string;
  name: string;
  completed: boolean;
  observations?: string;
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

  fetchProgress: () => Promise<void>;

  // Acciones Checklists
  createChecklist: (name: string) => Promise<string | undefined>;
  editChecklist: (id: string, name: string) => Promise<void>;
  deleteChecklist: (id: string) => Promise<void>;
  addTaskToChecklist: (checklistId: string, taskName: string) => Promise<void>;
  editTaskInChecklist: (checklistId: string, taskId: string, name: string) => Promise<void>;
  deleteTaskFromChecklist: (checklistId: string, taskId: string) => Promise<void>;
  toggleTaskInChecklist: (
    checklistId: string,
    taskId: string,
    forceStatus?: boolean,
    observations?: string,
  ) => Promise<void>;

  // Acciones Roadmaps
  createRoadmap: (name: string) => Promise<string | undefined>;
  editRoadmap: (id: string, name: string) => Promise<void>;
  deleteRoadmap: (id: string) => Promise<void>;
  toggleNodeInRoadmap: (
    roadmapId: string,
    nodeId: string,
    forceStatus?: boolean,
  ) => Promise<void>;
  addNodeToRoadmap: (
    roadmapId: string,
    parentNodeId: string,
    taskData: { title: string; description: string },
  ) => Promise<void>;
  editNodeInRoadmap: (
    roadmapId: string,
    nodeId: string,
    title: string,
    description: string,
  ) => Promise<void>;
  deleteNodeFromRoadmap: (roadmapId: string, nodeId: string) => Promise<void>;
  addTaskToRoadmapNode: (
    roadmapId: string,
    nodeId: string,
    taskName: string,
  ) => Promise<void>;
  editTaskInRoadmapNode: (
    roadmapId: string,
    nodeId: string,
    taskId: string,
    name: string,
  ) => Promise<void>;
  deleteTaskFromRoadmapNode: (
    roadmapId: string,
    nodeId: string,
    taskId: string,
  ) => Promise<void>;
  toggleTaskInRoadmapNode: (
    roadmapId: string,
    nodeId: string,
    taskId: string,
    forceStatus?: boolean,
    observations?: string,
  ) => Promise<void>;

  // Acciones Errores
  errorLog: ErrorItem[];
  logError: (title: string) => Promise<void>;
  editError: (id: string, title: string) => Promise<void>;
  deleteError: (id: string) => Promise<void>;
  resolveError: (id: string, learning: string) => Promise<void>;
}

export const useProgressStore = create<ProgressState>()(
  immer((set, get) => ({
    checklists: [],
    roadmaps: [],
    errorLog: [],

    fetchProgress: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 1. Fetch Errors
      const { data: errors } = await supabase.from('error_log').select('*').eq('user_id', user.id).order('date_created', { ascending: false });
      
      // 2. Fetch Checklists & Tasks
      const { data: checklistsData } = await supabase.from('checklists').select(`
        *,
        checklist_tasks (*)
      `).eq('user_id', user.id);

      // 3. Fetch Roadmaps & Nodes & Tasks
      const { data: roadmapsData } = await supabase.from('roadmaps').select(`
        *,
        roadmap_nodes (
          *,
          roadmap_node_tasks (*)
        )
      `).eq('user_id', user.id);

      set((state) => {
        if (errors) {
          state.errorLog = errors.map(e => ({
            id: e.id,
            title: e.title,
            learning: e.learning || undefined,
            resolved: e.resolved,
            dateCreated: new Date(e.date_created).getTime()
          }));
        }

        if (checklistsData) {
          state.checklists = checklistsData.map(c => ({
            id: c.id,
            name: c.name,
            tasks: (c.checklist_tasks as any[] || []).map(t => ({
              id: t.id,
              name: t.name,
              completed: t.completed,
              observations: t.observations
            }))
          }));
        }

        if (roadmapsData) {
          state.roadmaps = roadmapsData.map(r => ({
            id: r.id,
            name: r.name,
            nodes: (r.roadmap_nodes as any[] || []).map(n => ({
              id: n.id,
              title: n.title,
              description: n.description,
              x: n.x,
              y: n.y,
              completed: n.completed,
              parentId: n.parent_id,
              checklist: (n.roadmap_node_tasks as any[] || []).map(t => ({
                id: t.id,
                name: t.name,
                completed: t.completed,
                observations: t.observations
              }))
            }))
          }));
        }
      });
    },

    logError: async (title) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase.from('error_log').insert({
        user_id: user.id,
        title,
        resolved: false,
        date_created: new Date().toISOString()
      }).select().single();

      if (data && !error) {
        set((state) => {
          state.errorLog.unshift({
            id: data.id,
            title: data.title,
            resolved: data.resolved,
            dateCreated: new Date(data.date_created).getTime(),
          });
        });
      }
    },

    editError: async (id, title) => {
      set((state) => {
        const error = state.errorLog.find((err) => err.id === id);
        if (error) {
          error.title = title;
        }
      });
      await supabase.from('error_log').update({ title }).eq('id', id);
    },

    deleteError: async (id) => {
      set((state) => {
        state.errorLog = state.errorLog.filter((err) => err.id !== id);
      });
      await supabase.from('error_log').delete().eq('id', id);
    },

    resolveError: async (id, learning) => {
      set((state) => {
        const error = state.errorLog.find((err) => err.id === id);
        if (error) {
          error.resolved = true;
          error.learning = learning;
        }
      });
      await supabase.from('error_log').update({ resolved: true, learning }).eq('id', id);
    },

    createChecklist: async (name) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return undefined;

      const { data, error } = await supabase.from('checklists').insert({
        user_id: user.id,
        name,
        created_at: new Date().toISOString()
      }).select().single();

      if (data && !error) {
        set((state) => {
          state.checklists.push({ id: data.id, name: data.name, tasks: [] });
        });
        return data.id;
      }
      return undefined;
    },

    editChecklist: async (id, name) => {
      set((state) => {
        const checklist = state.checklists.find((c) => c.id === id);
        if (checklist) {
          checklist.name = name;
        }
      });
      await supabase.from('checklists').update({ name }).eq('id', id);
    },

    deleteChecklist: async (id) => {
      set((state) => {
        state.checklists = state.checklists.filter((c) => c.id !== id);
      });
      await supabase.from('checklists').delete().eq('id', id);
    },

    addTaskToChecklist: async (checklistId, taskName) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase.from('checklist_tasks').insert({
        user_id: user.id,
        checklist_id: checklistId,
        name: taskName,
        completed: false,
        created_at: new Date().toISOString()
      }).select().single();

      if (data && !error) {
        set((state) => {
          const checklist = state.checklists.find((c) => c.id === checklistId);
          if (checklist) {
            checklist.tasks.unshift({
              id: data.id,
              name: data.name,
              completed: data.completed,
            });
          }
        });
      }
    },

    editTaskInChecklist: async (checklistId, taskId, name) => {
      set((state) => {
        const checklist = state.checklists.find((c) => c.id === checklistId);
        if (checklist) {
          const task = checklist.tasks.find((t) => t.id === taskId);
          if (task) {
            task.name = name;
          }
        }
      });
      await supabase.from('checklist_tasks').update({ name }).eq('id', taskId);
    },

    deleteTaskFromChecklist: async (checklistId, taskId) => {
      set((state) => {
        const checklist = state.checklists.find((c) => c.id === checklistId);
        if (checklist) {
          checklist.tasks = checklist.tasks.filter((t) => t.id !== taskId);
        }
      });
      await supabase.from('checklist_tasks').delete().eq('id', taskId);
    },

    toggleTaskInChecklist: async (checklistId, taskId, forceStatus, observations) => {
      let finalStatus = false;
      let obsToSave = undefined;
      set((state) => {
        const checklist = state.checklists.find((c) => c.id === checklistId);
        if (checklist) {
          const task = checklist.tasks.find((t) => t.id === taskId);
          if (task) {
            task.completed = forceStatus !== undefined ? forceStatus : !task.completed;
            finalStatus = task.completed;
            if (observations !== undefined) {
              task.observations = observations;
              obsToSave = observations;
            }
          }
        }
      });
      const updateData: any = { completed: finalStatus };
      if (obsToSave !== undefined) updateData.observations = obsToSave;
      await supabase.from('checklist_tasks').update(updateData).eq('id', taskId);
    },

    createRoadmap: async (name) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return undefined;

      // Usamos transaction-like approach insertando Roadmap primero
      const { data: roadmapData, error } = await supabase.from('roadmaps').insert({
        user_id: user.id,
        name,
        created_at: new Date().toISOString()
      }).select().single();

      if (roadmapData && !error) {
        const { data: nodeData } = await supabase.from('roadmap_nodes').insert({
          user_id: user.id,
          roadmap_id: roadmapData.id,
          title: name,
          description: "Nodo principal",
          x: 1000,
          y: 150,
          completed: false,
          created_at: new Date().toISOString()
        }).select().single();

        if (nodeData) {
          const defaultNode: RoadmapNode = {
            id: nodeData.id,
            title: nodeData.title,
            description: nodeData.description,
            x: nodeData.x,
            y: nodeData.y,
            completed: nodeData.completed,
            checklist: [],
            parentId: null,
          };

          set((state) => {
            state.roadmaps.push({ id: roadmapData.id, name, nodes: [defaultNode] });
          });
          return roadmapData.id;
        }
      }
      return undefined;
    },

    editRoadmap: async (id, name) => {
      set((state) => {
        const roadmap = state.roadmaps.find((r) => r.id === id);
        if (roadmap) {
          roadmap.name = name;
        }
      });
      await supabase.from('roadmaps').update({ name }).eq('id', id);
    },

    deleteRoadmap: async (id) => {
      set((state) => {
        state.roadmaps = state.roadmaps.filter((r) => r.id !== id);
      });
      await supabase.from('roadmaps').delete().eq('id', id);
    },

    addNodeToRoadmap: async (roadmapId, parentNodeId, taskData) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      let newX = 0;
      let newY = 0;
      let calculatedNodes: RoadmapNode[] = [];
      
      set((state) => {
        const roadmap = state.roadmaps.find((r: any) => r.id === roadmapId);
        if (!roadmap) return;
        const parentNode = roadmap.nodes.find((n: any) => n.id === parentNodeId);
        if (!parentNode) return;

        newX = parentNode.x;
        newY = parentNode.y + 150;
      });

      const { data: nodeData, error } = await supabase.from('roadmap_nodes').insert({
          user_id: user.id,
          roadmap_id: roadmapId,
          parent_id: parentNodeId,
          title: taskData.title,
          description: taskData.description,
          x: newX,
          y: newY,
          completed: false,
          created_at: new Date().toISOString()
      }).select().single();

      if (nodeData && !error) {
         set((state) => {
            const roadmap = state.roadmaps.find((r: any) => r.id === roadmapId);
            if (!roadmap) return;

            roadmap.nodes.push({
              id: nodeData.id,
              title: nodeData.title,
              description: nodeData.description,
              x: nodeData.x,
              y: nodeData.y,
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

            const positionNodes = (nodeId: string, startX: number, y: number) => {
              const children = nodes.filter((n: any) => n.parentId === nodeId);
              let currentX = startX;
              for (const child of children) {
                const childWidth = subtreeWidths[child.id];
                const childRef = nodes.find((n: any) => n.id === child.id);
                if (childRef) {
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
            
            // Collect the updated coordinates to sync with supabase
            calculatedNodes = JSON.parse(JSON.stringify(roadmap.nodes));
         });
         
         // Sync updated coordinates to Supabase (in background)
         if (calculatedNodes.length > 0) {
           calculatedNodes.forEach(async (n) => {
              await supabase.from('roadmap_nodes').update({ x: n.x, y: n.y }).eq('id', n.id);
           });
         }
      }
    },

    editNodeInRoadmap: async (roadmapId, nodeId, title, description) => {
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
      await supabase.from('roadmap_nodes').update({ title, description }).eq('id', nodeId);
    },

    deleteNodeFromRoadmap: async (roadmapId, nodeId) => {
      let idsToDelete: string[] = [];
      let calculatedNodes: RoadmapNode[] = [];
      
      set((state) => {
        const roadmap = state.roadmaps.find((r) => r.id === roadmapId);
        if (roadmap) {
          const getDescendantIds = (parentId: string): string[] => {
            const children = roadmap.nodes.filter((n) => n.parentId === parentId);
            let ids = children.map((c) => c.id);
            for (const child of children) {
               ids = ids.concat(getDescendantIds(child.id));
            }
            return ids;
          };

          idsToDelete = [nodeId, ...getDescendantIds(nodeId)];
          roadmap.nodes = roadmap.nodes.filter((n) => !idsToDelete.includes(n.id));
          
          // RE-BALANCE TREE AFTER DELETION
          const nodes = roadmap.nodes;
          const root = nodes.find((n: any) => !n.parentId);
          if (root) {
            const NODE_SPACING_X = 180;
            const NODE_SPACING_Y = 150;

            const subtreeWidths: Record<string, number> = {};
            const calculateWidths = (nId: string): number => {
              const children = nodes.filter((n: any) => n.parentId === nId);
              if (children.length === 0) {
                subtreeWidths[nId] = NODE_SPACING_X;
                return NODE_SPACING_X;
              }
              let totalW = 0;
              for (const child of children) {
                totalW += calculateWidths(child.id);
              }
              subtreeWidths[nId] = totalW;
              return totalW;
            };

            calculateWidths(root.id);

            const positionNodes = (nId: string, startX: number, y: number) => {
              const children = nodes.filter((n: any) => n.parentId === nId);
              let currentX = startX;
              for (const child of children) {
                const childWidth = subtreeWidths[child.id];
                const childRef = nodes.find((n: any) => n.id === child.id);
                if (childRef) {
                  childRef.x = currentX + childWidth / 2;
                  childRef.y = y + NODE_SPACING_Y;
                  positionNodes(child.id, currentX, childRef.y);
                }
                currentX += childWidth;
              }
            };

            root.x = 1000;
            root.y = 150;

            const rootWidth = subtreeWidths[root.id] || NODE_SPACING_X;
            const startXGlobal = root.x - rootWidth / 2;
            positionNodes(root.id, startXGlobal, root.y);
            
            calculatedNodes = JSON.parse(JSON.stringify(roadmap.nodes));
          }
        }
      });
      if (idsToDelete.length > 0) {
         await supabase.from('roadmap_nodes').delete().in('id', idsToDelete);
      }
      if (calculatedNodes.length > 0) {
        calculatedNodes.forEach(async (n) => {
          await supabase.from('roadmap_nodes').update({ x: n.x, y: n.y }).eq('id', n.id);
        });
      }
    },

    toggleNodeInRoadmap: async (roadmapId, nodeId, forceStatus) => {
      let finalStatus = false;
      set((state) => {
        const roadmap = state.roadmaps.find((r) => r.id === roadmapId);
        if (roadmap) {
          const node = roadmap.nodes.find((n) => n.id === nodeId);
          if (node) {
            node.completed = forceStatus !== undefined ? forceStatus : !node.completed;
            finalStatus = node.completed;
          }
        }
      });
      await supabase.from('roadmap_nodes').update({ completed: finalStatus }).eq('id', nodeId);
    },

    addTaskToRoadmapNode: async (roadmapId, nodeId, taskName) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase.from('roadmap_node_tasks').insert({
        user_id: user.id,
        node_id: nodeId,
        name: taskName,
        completed: false,
        created_at: new Date().toISOString()
      }).select().single();

      if (data && !error) {
        set((state) => {
          const roadmap = state.roadmaps.find((r) => r.id === roadmapId);
          if (roadmap) {
            const node = roadmap.nodes.find((n) => n.id === nodeId);
            if (node) {
              node.checklist.unshift({
                id: data.id,
                name: data.name,
                completed: data.completed,
              });
              node.completed = false;
            }
          }
        });
        await supabase.from('roadmap_nodes').update({ completed: false }).eq('id', nodeId);
      }
    },

    editTaskInRoadmapNode: async (roadmapId, nodeId, taskId, name) => {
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
      await supabase.from('roadmap_node_tasks').update({ name }).eq('id', taskId);
    },

    deleteTaskFromRoadmapNode: async (roadmapId, nodeId, taskId) => {
      let allCompleted = false;
      set((state) => {
        const roadmap = state.roadmaps.find((r) => r.id === roadmapId);
        if (roadmap) {
          const node = roadmap.nodes.find((n) => n.id === nodeId);
          if (node) {
            node.checklist = node.checklist.filter((t) => t.id !== taskId);

            if (node.checklist.length === 0) {
              node.completed = false;
            } else {
              allCompleted = node.checklist.every((t) => t.completed);
              node.completed = allCompleted;
            }
          }
        }
      });
      await supabase.from('roadmap_node_tasks').delete().eq('id', taskId);
      await supabase.from('roadmap_nodes').update({ completed: allCompleted }).eq('id', nodeId);
    },

    toggleTaskInRoadmapNode: async (roadmapId, nodeId, taskId, forceStatus, observations) => {
      let finalTaskStatus = false;
      let finalNodeStatus = false;
      let obsToSave = undefined;
      set((state) => {
        const roadmap = state.roadmaps.find((r) => r.id === roadmapId);
        if (roadmap) {
          const node = roadmap.nodes.find((n) => n.id === nodeId);
          if (node) {
            const task = node.checklist.find((t) => t.id === taskId);
            if (task) {
              task.completed = forceStatus !== undefined ? forceStatus : !task.completed;
              finalTaskStatus = task.completed;
              if (observations !== undefined) {
                task.observations = observations;
                obsToSave = observations;
              }
            }

            if (node.checklist.length === 0) {
              node.completed = false;
            } else {
              finalNodeStatus = node.checklist.every((t) => t.completed);
              node.completed = finalNodeStatus;
            }
          }
        }
      });
      
      const updateData: any = { completed: finalTaskStatus };
      if (obsToSave !== undefined) updateData.observations = obsToSave;

      await supabase.from('roadmap_node_tasks').update(updateData).eq('id', taskId);
      await supabase.from('roadmap_nodes').update({ completed: finalNodeStatus }).eq('id', nodeId);
    },
  })),
);
