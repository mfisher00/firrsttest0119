"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import type { Roadmap, PlanningParams, Epic, EpicsTableConfig } from "@/lib/types";
import { generateRoadmap } from "@/lib/generator";
import { loadStoredData, saveStoredData } from "@/lib/storage";
import { migrateStoredRoadmap } from "@/lib/migration";
import { DEFAULT_PARAMS, DEFAULT_TABLE_CONFIG } from "@/lib/mock-data";

interface CanvasPreferences {
  showDependencies: boolean;
  highlightCritical: boolean;
}

interface RoadmapContextValue {
  params: PlanningParams;
  roadmap: Roadmap | null;
  tableConfig: EpicsTableConfig;
  canvasPrefs: CanvasPreferences;
  setParams: (p: PlanningParams) => void;
  setRoadmap: (r: Roadmap | null) => void;
  setTableConfig: (c: EpicsTableConfig) => void;
  setCanvasPrefs: (prefs: CanvasPreferences) => void;
  updateEpic: (epic: Epic) => void;
  addEpic: (epic: Epic) => void;
  removeEpic: (id: string) => void;
  generateFromParams: () => void;
  reset: () => void;
}

const RoadmapContext = createContext<RoadmapContextValue | null>(null);

function loadTableConfig(stored: { tableConfig?: unknown } | null): EpicsTableConfig {
  if (!stored?.tableConfig || typeof stored.tableConfig !== "object") {
    return { ...DEFAULT_TABLE_CONFIG, customColumns: [] };
  }
  const c = stored.tableConfig as Record<string, unknown>;
  const visible = Array.isArray(c.visibleColumnIds)
    ? (c.visibleColumnIds as string[])
    : DEFAULT_TABLE_CONFIG.visibleColumnIds;
  return { visibleColumnIds: visible, customColumns: [] };
}

function loadCanvasPrefs(stored: { canvasPrefs?: unknown } | null): CanvasPreferences {
  if (!stored?.canvasPrefs || typeof stored.canvasPrefs !== "object") {
    return { showDependencies: true, highlightCritical: true };
  }
  const prefs = stored.canvasPrefs as Partial<CanvasPreferences>;
  return {
    showDependencies: prefs.showDependencies ?? true,
    highlightCritical: prefs.highlightCritical ?? true,
  };
}

export function RoadmapProvider({ children }: { children: React.ReactNode }) {
  const [params, setParamsState] = useState<PlanningParams>(DEFAULT_PARAMS);
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [tableConfig, setTableConfigState] = useState<EpicsTableConfig>(DEFAULT_TABLE_CONFIG);
  const [canvasPrefs, setCanvasPrefsState] = useState<CanvasPreferences>({
    showDependencies: true,
    highlightCritical: true,
  });

  useEffect(() => {
    const stored = loadStoredData();
    if (stored?.roadmap && typeof stored.roadmap === "object") {
      const migrated = migrateStoredRoadmap(stored.roadmap);
      if (migrated) {
        setParamsState(migrated.params);
        setRoadmap(migrated);
      }
    } else if (stored?.input && typeof stored.input === "object") {
      const migrated = migrateStoredRoadmap({
        input: stored.input,
        epics: [],
        milestones: [],
        risks: [],
        assumptions: [],
        metrics: [],
        updatedAt: new Date().toISOString(),
      });
      if (migrated) setParamsState(migrated.params);
    }
    setTableConfigState(loadTableConfig(stored));
    setCanvasPrefsState(loadCanvasPrefs(stored));
  }, []);

  const setParams = useCallback((p: PlanningParams) => {
    setParamsState(p);
    saveStoredData({
      version: 1,
      input: p,
      roadmap,
      tableConfig: tableConfig,
      canvasPrefs: canvasPrefs,
    });
  }, [roadmap, tableConfig, canvasPrefs]);

  const setTableConfig = useCallback((c: EpicsTableConfig) => {
    setTableConfigState(c);
    saveStoredData({
      version: 1,
      input: params,
      roadmap,
      tableConfig: c,
      canvasPrefs: canvasPrefs,
    });
  }, [params, roadmap, canvasPrefs]);

  const setCanvasPrefs = useCallback((prefs: CanvasPreferences) => {
    setCanvasPrefsState(prefs);
    saveStoredData({
      version: 1,
      input: params,
      roadmap,
      tableConfig: tableConfig,
      canvasPrefs: prefs,
    });
  }, [params, roadmap, tableConfig]);

  const setRoadmapAndSave = useCallback((r: Roadmap | null) => {
    setRoadmap(r);
    saveStoredData({
      version: 1,
      input: params,
      roadmap: r,
      tableConfig: tableConfig,
      canvasPrefs: canvasPrefs,
    });
  }, [params, tableConfig, canvasPrefs]);

  const updateEpic = useCallback(
    (epic: Epic) => {
      if (!roadmap) return;
      const idx = roadmap.epics.findIndex((e) => e.id === epic.id);
      if (idx < 0) return;
      const next = [...roadmap.epics];
      next[idx] = epic;
      setRoadmapAndSave({ ...roadmap, epics: next });
    },
    [roadmap, setRoadmapAndSave]
  );

  const addEpic = useCallback(
    (epic: Epic) => {
      if (!roadmap) {
        const r: Roadmap = {
          params,
          epics: [epic],
          milestones: [],
          risks: [],
          assumptions: [],
          metrics: [],
          updatedAt: new Date().toISOString(),
        };
        setRoadmap(r);
        saveStoredData({
          version: 1,
          input: params,
          roadmap: r,
          tableConfig: tableConfig,
          canvasPrefs: canvasPrefs,
        });
      } else {
        const next = [...roadmap.epics, epic];
        setRoadmapAndSave({ ...roadmap, epics: next });
      }
    },
    [roadmap, params, tableConfig, canvasPrefs, setRoadmapAndSave]
  );

  const removeEpic = useCallback(
    (id: string) => {
      if (!roadmap) return;
      const next = roadmap.epics.filter((e) => e.id !== id);
      setRoadmapAndSave({ ...roadmap, epics: next });
    },
    [roadmap, setRoadmapAndSave]
  );

  const generateFromParams = useCallback(() => {
    const r = generateRoadmap(params);
    setRoadmap(r);
    saveStoredData({
      version: 1,
      input: params,
      roadmap: r,
      tableConfig: tableConfig,
      canvasPrefs: canvasPrefs,
    });
  }, [params, tableConfig, canvasPrefs]);

  const reset = useCallback(() => {
    setParamsState(DEFAULT_PARAMS);
    setRoadmap(null);
    setTableConfigState(DEFAULT_TABLE_CONFIG);
    setCanvasPrefsState({ showDependencies: true, highlightCritical: true });
    saveStoredData({
      version: 1,
      input: DEFAULT_PARAMS,
      roadmap: null,
      tableConfig: DEFAULT_TABLE_CONFIG,
      canvasPrefs: { showDependencies: true, highlightCritical: true },
    });
  }, []);

  return (
    <RoadmapContext.Provider
      value={{
        params,
        roadmap,
        tableConfig,
        canvasPrefs,
        setParams,
        setRoadmap: setRoadmapAndSave,
        setTableConfig,
        setCanvasPrefs,
        updateEpic,
        addEpic,
        removeEpic,
        generateFromParams,
        reset,
      }}
    >
      {children}
    </RoadmapContext.Provider>
  );
}

export function useRoadmap() {
  const ctx = useContext(RoadmapContext);
  if (!ctx) throw new Error("useRoadmap must be used within RoadmapProvider");
  return ctx;
}
