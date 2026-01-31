"use client";

import { useState, useMemo } from "react";
import { useRoadmap } from "@/app/roadmap-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EpicsTable } from "./epics-table";
import { TableSettingsModal } from "./table-settings-modal";
import type { Epic } from "@/lib/types";
import { Search, Plus, Settings2, X } from "lucide-react";

const EMPTY_EPICS: Epic[] = [];

function defaultEpic(): Epic {
  return {
    id: `epic-${Date.now()}`,
    title: "Новый эпик",
    goal: "",
    impact: 3,
    effort: 3,
    durationWeeks: 2,
    startWeek: 0,
    team: "ALL",
    capacityPercent: 50,
    status: "unplanned",
    criticality: "Medium",
    dependencyIds: [],
  };
}

export function EpicsScreen() {
  const {
    roadmap,
    tableConfig,
    setTableConfig,
    addEpic,
    updateEpic,
    removeEpic,
  } = useRoadmap();

  const [searchQuery, setSearchQuery] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  // #region agent log
  fetch("http://127.0.0.1:7242/ingest/618e8be8-70da-405b-bfea-587bc2b448cd", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: "debug-session",
      runId: "baseline",
      hypothesisId: "H1",
      location: "components/roadmap/epics-screen.tsx:49",
      message: "EpicsScreen state",
      data: {
        epicsCount: roadmap?.epics?.length ?? 0,
        searchQuery,
      },
      timestamp: Date.now(),
    }),
  }).catch(() => {});
  // #endregion

  const epics = useMemo(() => roadmap?.epics ?? EMPTY_EPICS, [roadmap?.epics]);
  const filteredEpics = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return epics;
    return epics.filter((epic) => {
      const haystack = [
        epic.title,
        epic.goal,
        epic.problem,
        epic.solution,
        epic.source,
        epic.category,
        epic.criticality,
        epic.team,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [epics, searchQuery]);

  const handleAddEpic = () => {
    const newEpic = defaultEpic();
    addEpic(newEpic);
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] min-h-[400px] flex-col">
      {/* Тулбар: поиск, настройки, добавить эпик */}
      <div className="mb-3 flex w-full flex-wrap items-center justify-between gap-4">
        <div className="relative w-full flex-1 min-w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <Input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Поиск по эпикам"
            className="h-9 pl-9 pr-9"
          />
          {searchQuery ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-zinc-400 hover:text-zinc-200"
              onClick={() => setSearchQuery("")}
              aria-label="Очистить поиск"
            >
              <X className="h-4 w-4" />
            </Button>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSettingsOpen(true)}
          >
            <Settings2 className="mr-1 h-4 w-4" />
            Настройки таблицы
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={handleAddEpic}
          >
            <Plus className="mr-1 h-4 w-4" />
            Добавить эпик
          </Button>
        </div>
      </div>

      {/* Таблица эпиков (анализ и скоринг) */}
      <div className="flex w-full flex-1 min-h-0">
        <EpicsTable
          epics={filteredEpics}
          config={tableConfig}
          onConfigChange={setTableConfig}
          onUpdateEpic={updateEpic}
          onRemoveEpic={removeEpic}
          searchQuery={searchQuery}
        />
      </div>

      <TableSettingsModal
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        config={tableConfig}
        onSave={setTableConfig}
      />
    </div>
  );
}
