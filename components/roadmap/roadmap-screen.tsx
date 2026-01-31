"use client";

import { useState } from "react";

import { ProductCard } from "./product-card";
import { RoadmapCanvas } from "./roadmap-canvas";
import { PlanningTable } from "./planning-table";
import { Button } from "@/components/ui/button";
import { useRoadmap } from "@/app/roadmap-context";
import { cn } from "@/lib/utils";

type ViewMode = "roadmap" | "table";

export function RoadmapScreen() {
  const [mode, setMode] = useState<ViewMode>("roadmap");
  const { roadmap, updateEpic } = useRoadmap();
  const epics = roadmap?.epics ?? [];

  return (
    <div className="flex h-[calc(100vh-8rem)] min-h-[400px] flex-col">
      <div className="mb-4 w-full">
        <ProductCard />
      </div>

      <div className="mb-3 flex items-center justify-between">
        <div className="text-sm text-zinc-400">
          Режим планирования: {mode === "roadmap" ? "Roadmap" : "Таблица"}
        </div>
        <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-900/60 p-1">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className={cn(
              "h-8 px-3 text-xs",
              mode === "roadmap" && "bg-zinc-800 text-zinc-100"
            )}
            onClick={() => setMode("roadmap")}
          >
            Roadmap
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className={cn(
              "h-8 px-3 text-xs",
              mode === "table" && "bg-zinc-800 text-zinc-100"
            )}
            onClick={() => setMode("table")}
          >
            Таблица
          </Button>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {mode === "roadmap" ? (
          <RoadmapCanvas />
        ) : (
          <PlanningTable epics={epics} onUpdateEpic={updateEpic} />
        )}
      </div>
    </div>
  );
}