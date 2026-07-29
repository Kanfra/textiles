import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { KENTE_MOTIFS } from '../constants/motifs';
import { YarnStyleId } from '../constants/yarnStyles';

// ─────────────────────────────────────────────────────────────────────────────
// BAND — the primary professional weaving primitive.
// A Band is a solid horizontal block that stretches the full width of a strip,
// mimicking how a real Kente weaver packs weft threads row-by-row.
// ─────────────────────────────────────────────────────────────────────────────
export type BandType = 'solid' | 'stripe' | 'motif';

export interface Band {
  id: string;
  type: BandType;
  // Number of grid rows this band occupies (1–20)
  heightRows: number;
  // Solid / primary fill colour
  color: string;
  // Second stripe colour (only used when type === 'stripe')
  stripeColor?: string;
  // Stripe repeat in rows: every N rows alternate (only when type === 'stripe')
  stripeEvery?: number;
  // Optional motif overlay (only when type === 'motif')
  motifId?: string;
  motifColor?: string;
}

export interface GridCell {
  row: number;
  col: number;
  motifId: string | null;
  color: string | null;
  backgroundColor: string | null;
  selected: boolean;
  rotation: 0 | 90 | 180 | 270;
  diagonal: boolean;
}

export interface Project {
  id: string;
  name: string;
  lastModified: number;
  canvasData: {
    backgroundColor: string;
    gridCols: number;
    gridRows: number;
  };
  grid: GridCell[][];
  // Professional band-based composition (stacked top-to-bottom).
  // These bands are rendered ON TOP of the raw warp thread canvas.
  bands: Band[];
}

interface ProjectState {
  currentProject: Project | null;
  projectHistory: Project[];
  historyIndex: number;
  projects: Project[];
  activeColor: string;
  activeStripeColor: string;
  activeMotifId: string;
  isSelectMode: boolean;
  showGridBorders: boolean;
  activeYarnStyle: YarnStyleId;
  repeatStrips: number;

  setCurrentProject: (project: Project | null) => void;
  createProject: (name: string, cols?: number, rows?: number) => void;
  updateProjectName: (name: string) => void;
  setActiveColor: (color: string) => void;
  setActiveStripeColor: (color: string) => void;
  setActiveMotifId: (id: string) => void;
  setCanvasBackgroundColor: (color: string) => void;
  setIsSelectMode: (mode: boolean) => void;
  toggleGridBorders: () => void;
  setActiveYarnStyle: (style: YarnStyleId) => void;
  setRepeatStrips: (count: number) => void;

  // History Actions
  saveHistory: () => void;
  undo: () => void;
  redo: () => void;

  // Grid Actions
  toggleCellSelected: (row: number, col: number) => void;
  fillSelectedCells: () => void;
  fillSelectedCellsBackground: () => void;
  fillAllCells: (type: 'motif' | 'bg') => void;
  clearSelectedCells: () => void;
  rotateSelectedCells: (direction: 0 | 90 | 180 | 270) => void;
  toggleDiagonalSelectedCells: () => void;
  selectAll: () => void;
  deselectAll: () => void;

  // Advanced Canvas Actions
  addRows: (count: number) => void;
  removeRows: (count: number) => void;
  addCols: (count: number) => void;
  removeCols: (count: number) => void;
  clearCanvas: () => void;

  // ── Band Actions (professional weaving layer) ──
  addBand: (band: Omit<Band, 'id'>) => void;
  updateBand: (id: string, patch: Partial<Omit<Band, 'id'>>) => void;
  duplicateBand: (id: string) => void;
  deleteBand: (id: string) => void;
  moveBand: (id: string, direction: 'up' | 'down') => void;
  clearBands: () => void;
  mirrorBands: () => void;
}

const generateEmptyGrid = (rows: number, cols: number): GridCell[][] => {
  const grid: GridCell[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: GridCell[] = [];
    for (let c = 0; c < cols; c++) {
      row.push({
        row: r,
        col: c,
        motifId: null,
        color: null,
        backgroundColor: null,
        selected: false,
        rotation: 0 as 0 | 90 | 180 | 270,
        diagonal: false,
      });
    }
    grid.push(row);
  }
  return grid;
};

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      currentProject: null,
      projectHistory: [],
      historyIndex: -1,
      projects: [],
      activeColor: '#D4AF37', // Default to Kente Gold
      activeStripeColor: '#FFFFFF', // Default stripe second color
      activeMotifId: KENTE_MOTIFS[0].id,
      isSelectMode: false,
      showGridBorders: true,
      activeYarnStyle: 'straight' as YarnStyleId,
      repeatStrips: 1,

      setCurrentProject: (project) => set({ currentProject: project, isSelectMode: false, projectHistory: project ? [project] : [], historyIndex: project ? 0 : -1 }),

      createProject: (name, cols = 6, rows = 20) => {
        // Default starter bands: classic Kente structure — narrow accent + wide body + narrow accent
        const defaultBands: Band[] = [
          { id: 'b1', type: 'solid',  heightRows: 2, color: '#D4AF37' },
          { id: 'b2', type: 'stripe', heightRows: 1, color: '#006400', stripeColor: '#DC143C', stripeEvery: 1 },
          { id: 'b3', type: 'solid',  heightRows: 4, color: '#000000' },
          { id: 'b4', type: 'motif',  heightRows: 3, color: '#8B0000', motifId: 'kente-checker', motifColor: '#D4AF37' },
          { id: 'b5', type: 'solid',  heightRows: 4, color: '#000000' },
          { id: 'b6', type: 'stripe', heightRows: 1, color: '#006400', stripeColor: '#DC143C', stripeEvery: 1 },
          { id: 'b7', type: 'solid',  heightRows: 2, color: '#D4AF37' },
        ];
        const newProject: Project = {
          id: Date.now().toString(),
          name,
          lastModified: Date.now(),
          canvasData: {
            backgroundColor: '#F8F9FA', // Crisp white thread base
            gridCols: cols,
            gridRows: rows,
          },
          grid: generateEmptyGrid(rows, cols),
          bands: defaultBands,
        };
        set((state) => ({
          projects: [...state.projects, newProject],
          currentProject: newProject,
          isSelectMode: false,
          projectHistory: [newProject],
          historyIndex: 0,
        }));
      },

      updateProjectName: (name: string) => set((state) => {
        if (!state.currentProject) return state;
        const updatedProject = { ...state.currentProject, name, lastModified: Date.now() };
        return {
          currentProject: updatedProject,
          projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p)
        };
      }),

      saveHistory: () => set((state) => {
        if (!state.currentProject) return state;
        const newHistory = state.projectHistory.slice(0, state.historyIndex + 1);
        newHistory.push(JSON.parse(JSON.stringify(state.currentProject))); // Deep copy
        
        // Limit history to 20 states
        if (newHistory.length > 20) {
          newHistory.shift();
        }
        
        return {
          projectHistory: newHistory,
          historyIndex: newHistory.length - 1
        };
      }),

      undo: () => set((state) => {
        if (!state.currentProject || state.historyIndex <= 0) return state;
        const newIndex = state.historyIndex - 1;
        const prevProject = JSON.parse(JSON.stringify(state.projectHistory[newIndex]));
        return {
          currentProject: prevProject,
          historyIndex: newIndex,
          projects: state.projects.map(p => p.id === prevProject.id ? prevProject : p)
        };
      }),

      redo: () => set((state) => {
        if (!state.currentProject || state.historyIndex >= state.projectHistory.length - 1) return state;
        const newIndex = state.historyIndex + 1;
        const nextProject = JSON.parse(JSON.stringify(state.projectHistory[newIndex]));
        return {
          currentProject: nextProject,
          historyIndex: newIndex,
          projects: state.projects.map(p => p.id === nextProject.id ? nextProject : p)
        };
      }),

      setCanvasBackgroundColor: (color) => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;
        const updatedProject = {
          ...state.currentProject,
          canvasData: {
            ...state.currentProject.canvasData,
            backgroundColor: color,
          },
          lastModified: Date.now()
        };
        return {
          currentProject: updatedProject,
          projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p)
        };
        });
      },

      setActiveColor: (color) => set({ activeColor: color }),
      setActiveStripeColor: (color) => set({ activeStripeColor: color }),
      setActiveMotifId: (id) => set({ activeMotifId: id }),
      setIsSelectMode: (mode) => set((state) => {
        // If turning off select mode, deselect all cells
        if (!mode && state.currentProject) {
          const newGrid = state.currentProject.grid.map(row => 
            row.map(cell => ({ ...cell, selected: false }))
          );
          const updatedProject = { ...state.currentProject, grid: newGrid };
          return { isSelectMode: mode, currentProject: updatedProject };
        }
        return { isSelectMode: mode };
      }),
      toggleGridBorders: () => set((state) => ({ showGridBorders: !state.showGridBorders })),
      setActiveYarnStyle: (style) => set({ activeYarnStyle: style }),
      setRepeatStrips: (count) => set({ repeatStrips: count }),

      toggleCellSelected: (r, c) => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject || !state.isSelectMode) return state;
        
        const newGrid = [...state.currentProject.grid];
        newGrid[r] = [...newGrid[r]];
        newGrid[r][c] = { ...newGrid[r][c], selected: !newGrid[r][c].selected };

        const updatedProject = { ...state.currentProject, grid: newGrid, lastModified: Date.now() };
        return {
          currentProject: updatedProject,
          projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p)
        };
        });
      },

      fillSelectedCells: () => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;

        const newGrid = state.currentProject.grid.map(row => 
          row.map(cell => {
            if (cell.selected) {
              return { ...cell, motifId: state.activeMotifId, color: state.activeColor };
            }
            return cell;
          })
        );

        const updatedProject = { ...state.currentProject, grid: newGrid, lastModified: Date.now() };
        return {
          currentProject: updatedProject,
          projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p)
        };
        });
      },

      fillSelectedCellsBackground: () => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;

        const newGrid = state.currentProject.grid.map(row => 
          row.map(cell => {
            if (cell.selected) {
              return { ...cell, backgroundColor: state.activeColor };
            }
            return cell;
          })
        );

        const updatedProject = { ...state.currentProject, grid: newGrid, lastModified: Date.now() };
        return {
          currentProject: updatedProject,
          projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p)
        };
        });
      },

      fillAllCells: (type) => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;

        const newGrid = state.currentProject.grid.map(row => 
          row.map(cell => {
            if (type === 'motif') {
              return { ...cell, motifId: state.activeMotifId, color: state.activeColor };
            } else {
              return { ...cell, backgroundColor: state.activeColor };
            }
          })
        );

        const updatedProject = { ...state.currentProject, grid: newGrid, lastModified: Date.now() };
        return {
          currentProject: updatedProject,
          projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p)
        };
        });
      },

      clearSelectedCells: () => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;

        const newGrid = state.currentProject.grid.map(row => 
          row.map(cell => {
            if (cell.selected) {
              return { ...cell, motifId: null, color: null, backgroundColor: null, rotation: 0 as 0 | 90 | 180 | 270, diagonal: false };
            }
            return cell;
          })
        );

        const updatedProject = { ...state.currentProject, grid: newGrid, lastModified: Date.now() };
        return {
          currentProject: updatedProject,
          projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p)
        };
        });
      },

      rotateSelectedCells: (direction) => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;

        const newGrid = state.currentProject.grid.map(row => 
          row.map(cell => {
            if (cell.selected && cell.motifId) {
              return { ...cell, rotation: direction };
            }
            return cell;
          })
        );

        const updatedProject = { ...state.currentProject, grid: newGrid, lastModified: Date.now() };
        return {
          currentProject: updatedProject,
          projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p)
        };
        });
      },

      toggleDiagonalSelectedCells: () => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;

        const newGrid = state.currentProject.grid.map(row => 
          row.map(cell => {
            if (cell.selected && cell.motifId) {
              return { ...cell, diagonal: !cell.diagonal };
            }
            return cell;
          })
        );

        const updatedProject = { ...state.currentProject, grid: newGrid, lastModified: Date.now() };
        return {
          currentProject: updatedProject,
          projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p)
        };
        });
      },

      selectAll: () => set((state) => {
        if (!state.currentProject) return state;
        const newGrid = state.currentProject.grid.map(row => 
          row.map(cell => ({ ...cell, selected: true }))
        );
        const updatedProject = { ...state.currentProject, grid: newGrid };
        return { currentProject: updatedProject };
      }),

      deselectAll: () => set((state) => {
        if (!state.currentProject) return state;
        const newGrid = state.currentProject.grid.map(row => 
          row.map(cell => ({ ...cell, selected: false }))
        );
        const updatedProject = { ...state.currentProject, grid: newGrid };
        return { currentProject: updatedProject };
      }),

      addRows: (count) => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;
        const project = state.currentProject;
        const newRows = project.canvasData.gridRows + count;
        
        // Add new empty rows to the grid
        const additionalRows: GridCell[][] = [];
        for (let r = project.canvasData.gridRows; r < newRows; r++) {
          const row: GridCell[] = [];
          for (let c = 0; c < project.canvasData.gridCols; c++) {
            row.push({
              row: r, col: c, motifId: null, color: null, backgroundColor: null,
              selected: false, rotation: 0 as 0 | 90 | 180 | 270, diagonal: false
            });
          }
          additionalRows.push(row);
        }
        
        const newGrid = [...project.grid, ...additionalRows];
        const updatedProject = { 
          ...project, 
          grid: newGrid, 
          canvasData: { ...project.canvasData, gridRows: newRows },
          lastModified: Date.now() 
        };
        return { currentProject: updatedProject, projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p) };
        });
      },

      removeRows: (count) => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;
        const project = state.currentProject;
        const newRows = Math.max(1, project.canvasData.gridRows - count);
        if (newRows === project.canvasData.gridRows) return state;

        const newGrid = project.grid.slice(0, newRows);
        const updatedProject = { 
          ...project, 
          grid: newGrid, 
          canvasData: { ...project.canvasData, gridRows: newRows },
          lastModified: Date.now() 
        };
        return { currentProject: updatedProject, projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p) };
        });
      },

      addCols: (count) => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;
        const project = state.currentProject;
        const newCols = project.canvasData.gridCols + count;
        
        const newGrid = project.grid.map((row, r) => {
          const newRow = [...row];
          for (let c = project.canvasData.gridCols; c < newCols; c++) {
            newRow.push({
              row: r, col: c, motifId: null, color: null, backgroundColor: null,
              selected: false, rotation: 0 as 0 | 90 | 180 | 270, diagonal: false
            });
          }
          return newRow;
        });

        const updatedProject = { 
          ...project, 
          grid: newGrid, 
          canvasData: { ...project.canvasData, gridCols: newCols },
          lastModified: Date.now() 
        };
        return { currentProject: updatedProject, projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p) };
        });
      },

      removeCols: (count) => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;
        const project = state.currentProject;
        const newCols = Math.max(2, project.canvasData.gridCols - count); // Minimum 1 strip (2 cols)
        if (newCols === project.canvasData.gridCols) return state;

        const newGrid = project.grid.map(row => row.slice(0, newCols));
        const updatedProject = { 
          ...project, 
          grid: newGrid, 
          canvasData: { ...project.canvasData, gridCols: newCols },
          lastModified: Date.now() 
        };
        return { currentProject: updatedProject, projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p) };
        });
      },

      clearCanvas: () => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;
        const project = state.currentProject;
        const newGrid = project.grid.map(row => 
          row.map(cell => ({ ...cell, motifId: null, color: null, backgroundColor: null, selected: false }))
        );
        const updatedProject = { ...project, grid: newGrid, lastModified: Date.now() };
        return { currentProject: updatedProject, projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p) };
        });
      },

      // ── Band Actions ────────────────────────────────────────────────────────────
      addBand: (band) => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;
        const newBand: Band = { ...band, id: Date.now().toString() };
        const updatedProject = {
          ...state.currentProject,
          bands: [...(state.currentProject.bands || []), newBand],
          lastModified: Date.now(),
        };
        return { currentProject: updatedProject, projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p) };
        });
      },

      updateBand: (id, patch) => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;
        const updatedProject = {
          ...state.currentProject,
          bands: (state.currentProject.bands || []).map(b => b.id === id ? { ...b, ...patch } : b),
          lastModified: Date.now(),
        };
        return { currentProject: updatedProject, projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p) };
        });
      },

      duplicateBand: (id) => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;
        const bands = [...(state.currentProject.bands || [])];
        const idx = bands.findIndex(b => b.id === id);
        if (idx < 0) return state;
        
        const bandToCopy = bands[idx];
        const newBand = { ...bandToCopy, id: Date.now().toString() };
        
        // Insert right after the copied band
        bands.splice(idx + 1, 0, newBand);
        
        const updatedProject = { ...state.currentProject, bands, lastModified: Date.now() };
        return { currentProject: updatedProject, projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p) };
        });
      },

      deleteBand: (id) => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;
        const updatedProject = {
          ...state.currentProject,
          bands: (state.currentProject.bands || []).filter(b => b.id !== id),
          lastModified: Date.now(),
        };
        return { currentProject: updatedProject, projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p) };
        });
      },

      moveBand: (id, direction) => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;
        const bands = [...(state.currentProject.bands || [])];
        const idx = bands.findIndex(b => b.id === id);
        if (idx < 0) return state;
        const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (swapIdx < 0 || swapIdx >= bands.length) return state;
        [bands[idx], bands[swapIdx]] = [bands[swapIdx], bands[idx]];
        const updatedProject = { ...state.currentProject, bands, lastModified: Date.now() };
        return { currentProject: updatedProject, projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p) };
        });
      },

      clearBands: () => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;
          const updatedProject = { ...state.currentProject, bands: [], lastModified: Date.now() };
          return { currentProject: updatedProject, projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p) };
        });
      },

      mirrorBands: () => {
        get().saveHistory();
        set((state) => {
          if (!state.currentProject) return state;
          const currentBands = state.currentProject.bands || [];
          if (currentBands.length <= 1) return state;

          // Duplicate all bands except the very last one, and reverse them.
          // Example: [A, B, C] -> [C, B, A] (omit C) -> [B, A] -> append to get [A, B, C, B, A]
          const mirroredBands = [...currentBands];
          for (let i = currentBands.length - 2; i >= 0; i--) {
            const bandToCopy = currentBands[i];
            mirroredBands.push({ ...bandToCopy, id: Date.now().toString() + i });
          }

          const updatedProject = { ...state.currentProject, bands: mirroredBands, lastModified: Date.now() };
          return { currentProject: updatedProject, projects: state.projects.map(p => p.id === updatedProject.id ? updatedProject : p) };
        });
      },
    }),
    {
      name: 'kente-project-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
