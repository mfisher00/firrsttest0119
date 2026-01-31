"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { EpicsTableConfig } from "@/lib/types";
import { EPIC_TABLE_SYSTEM_COLUMN_IDS } from "@/lib/types";
import { cn } from "@/lib/utils";

const SYSTEM_COLUMN_LABELS: Record<string, string> = {
  problem: "Проблема",
  solution: "Решение",
  source: "Источник",
  category: "Категория",
  effort: "Effort",
  impact: "Impact",
  criticality: "Criticality",
  teams: "Команды",
  capacityTotal: "Capacity (total)",
};

interface TableSettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: EpicsTableConfig;
  onSave: (config: EpicsTableConfig) => void;
}

export function TableSettingsModal({
  open,
  onOpenChange,
  config,
  onSave,
}: TableSettingsModalProps) {
  const [visibleIds, setVisibleIds] = useState<Set<string>>(
    () => new Set(config.visibleColumnIds)
  );
  const handleToggleSystem = (id: string) => {
    setVisibleIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSave = () => {
    onSave({
      visibleColumnIds: Array.from(visibleIds),
      customColumns: [],
    });
    onOpenChange(false);
  };

  const allSystemIds = [...EPIC_TABLE_SYSTEM_COLUMN_IDS];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-lg border-zinc-800 bg-zinc-900 text-zinc-100"
      >
        <DialogHeader>
          <DialogTitle className="text-zinc-100">Настройки таблицы</DialogTitle>
        </DialogHeader>
        <div className="grid gap-6 py-2">
          <div>
            <Label className="mb-2 block text-zinc-400">
              Показать / скрыть столбцы
            </Label>
            <div className="flex flex-wrap gap-3">
              {allSystemIds.map((id) => (
                <label
                  key={id}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded border px-3 py-1.5 text-sm transition-colors",
                    visibleIds.has(id)
                      ? "border-zinc-600 bg-zinc-800 text-zinc-200"
                      : "border-zinc-700 bg-zinc-800/50 text-zinc-500"
                  )}
                >
                  <input
                    type="checkbox"
                    checked={visibleIds.has(id)}
                    onChange={() => handleToggleSystem(id)}
                    className="rounded border-zinc-600 bg-zinc-800"
                  />
                  {SYSTEM_COLUMN_LABELS[id] ?? id}
                </label>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Отмена
          </Button>
          <Button
            type="button"
            variant="default"
            onClick={handleSave}
          >
            Сохранить
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
