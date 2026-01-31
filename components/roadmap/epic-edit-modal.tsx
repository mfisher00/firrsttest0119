"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  Epic,
  TeamStream,
  Criticality,
  EffortScale,
  EpicSource,
  EpicCategory,
  CustomColumnDef,
  EpicContribution,
} from "@/lib/types";
import { getEpicContributions, normalizeContributions } from "@/lib/contributions";
import { cn } from "@/lib/utils";
import { TeamContributionsEditor } from "./team-contributions-editor";

const TEAMS: TeamStream[] = ["Frontend", "Backend", "Mobile", "ALL"];
const CRITICALITIES: Criticality[] = ["Low", "Medium", "High"];
const EFFORT_OPTIONS: EffortScale[] = [1, 2, 3, 4, 5, "S", "M", "L"];
const SOURCES: EpicSource[] = [
  "user feedback",
  "analytics",
  "stakeholder",
  "incident",
  "hypothesis",
];
const CATEGORIES: EpicCategory[] = [
  "Feature",
  "Tech",
  "UX",
  "Security",
  "Infra",
  "Growth",
];

interface EpicEditModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  epic: Epic | null;
  allEpics: Epic[];
  customColumns: CustomColumnDef[];
  onSave: (epic: Epic) => void;
}

export function EpicEditModal({
  open,
  onOpenChange,
  epic,
  allEpics,
  customColumns,
  onSave,
}: EpicEditModalProps) {
  const [title, setTitle] = useState("");
  const [goal, setGoal] = useState("");
  const [problem, setProblem] = useState("");
  const [solution, setSolution] = useState("");
  const [source, setSource] = useState<EpicSource | "">("");
  const [category, setCategory] = useState<EpicCategory | "">("");
  const [impact, setImpact] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [effort, setEffort] = useState<EffortScale>(3);
  const [durationWeeks, setDurationWeeks] = useState(2);
  const [startWeek, setStartWeek] = useState(0);
  const [team, setTeam] = useState<TeamStream>("ALL");
  const [capacityPercent, setCapacityPercent] = useState(50);
  const [criticality, setCriticality] = useState<Criticality>("Medium");
  const [dependencyIds, setDependencyIds] = useState<string[]>([]);
  const [customFields, setCustomFields] = useState<Record<string, number | string | boolean>>({});
  const [color, setColor] = useState("");
  const [locked, setLocked] = useState(false);
  const [contributions, setContributions] = useState<EpicContribution[]>([]);

  useEffect(() => {
    if (epic && open) {
      setTitle(epic.title);
      setGoal(epic.goal);
      setProblem(epic.problem ?? "");
      setSolution(epic.solution ?? "");
      setSource(epic.source ?? "");
      setCategory(epic.category ?? "");
      setImpact(epic.impact);
      setEffort(epic.effort);
      setDurationWeeks(epic.durationWeeks);
      setStartWeek(epic.startWeek);
      setTeam(epic.team);
      setCapacityPercent(epic.capacityPercent);
      setCriticality(epic.criticality);
      setDependencyIds(epic.dependencyIds ?? []);
      setCustomFields({ ...epic.customFields });
      setColor(epic.color ?? "");
      setLocked(epic.locked ?? false);
      setContributions(getEpicContributions(epic));
    }
  }, [epic, open]);

  if (!epic) return null;

  const handleSave = () => {
    const next: Epic = {
      ...epic,
      title,
      goal,
      problem: problem.trim() || undefined,
      solution: solution.trim() || undefined,
      source: source || undefined,
      category: category || undefined,
      impact,
      effort,
      durationWeeks,
      startWeek,
      team,
      capacityPercent,
      criticality,
      dependencyIds,
      contributions: normalizeContributions(contributions),
      customFields: Object.keys(customFields).length ? customFields : undefined,
      color: color.trim() || undefined,
      locked,
    };
    onSave(next);
    onOpenChange(false);
  };

  const toggleDependency = (id: string) => {
    if (id === epic.id) return;
    setDependencyIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const setCustomField = (colId: string, value: number | string | boolean) => {
    setCustomFields((prev) => ({ ...prev, [colId]: value }));
  };

  const otherEpics = allEpics.filter((e) => e.id !== epic.id);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[90vh] max-w-2xl overflow-y-auto border-zinc-800 bg-zinc-900 text-zinc-100"
      >
        <DialogHeader>
          <DialogTitle className="text-zinc-100">Редактировать эпик</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-2 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label className="text-zinc-400">Эпик / Задача</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="border-zinc-700 bg-zinc-800 text-zinc-100"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label className="text-zinc-400">Цель (1 строка)</Label>
            <Input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="border-zinc-700 bg-zinc-800 text-zinc-100"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label className="text-zinc-400">Проблема</Label>
            <Textarea
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              rows={2}
              className="resize-none border-zinc-700 bg-zinc-800 text-zinc-100"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label className="text-zinc-400">Решение</Label>
            <Textarea
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              rows={2}
              className="resize-none border-zinc-700 bg-zinc-800 text-zinc-100"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-400">Источник</Label>
            <Select value={source || "none"} onValueChange={(v) => setSource(v === "none" ? "" : (v as EpicSource))}>
              <SelectTrigger className="border-zinc-700 bg-zinc-800 text-zinc-100">
                <SelectValue placeholder="—" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">—</SelectItem>
                {SOURCES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-400">Категория</Label>
            <Select value={category || "none"} onValueChange={(v) => setCategory(v === "none" ? "" : (v as EpicCategory))}>
              <SelectTrigger className="border-zinc-700 bg-zinc-800 text-zinc-100">
                <SelectValue placeholder="—" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">—</SelectItem>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-400">Impact (1–5)</Label>
            <Select value={String(impact)} onValueChange={(v) => setImpact(Number(v) as 1 | 2 | 3 | 4 | 5)}>
              <SelectTrigger className="border-zinc-700 bg-zinc-800 text-zinc-100">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {([1, 2, 3, 4, 5] as const).map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-400">Effort</Label>
            <Select
              value={String(effort)}
              onValueChange={(v) =>
                setEffort(
                  ["S", "M", "L"].includes(v) ? (v as "S" | "M" | "L") : (Number(v) as 1 | 2 | 3 | 4 | 5)
                )
              }
            >
              <SelectTrigger className="border-zinc-700 bg-zinc-800 text-zinc-100">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EFFORT_OPTIONS.map((n) => (
                  <SelectItem key={String(n)} value={String(n)}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-400">Criticality</Label>
            <Select value={criticality} onValueChange={(v) => setCriticality(v as Criticality)}>
              <SelectTrigger className="border-zinc-700 bg-zinc-800 text-zinc-100">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CRITICALITIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-400">Team</Label>
            <Select value={team} onValueChange={(v) => setTeam(v as TeamStream)}>
              <SelectTrigger className="border-zinc-700 bg-zinc-800 text-zinc-100">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TEAMS.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-400">Duration (нед.)</Label>
            <Input
              type="number"
              min={1}
              value={durationWeeks}
              onChange={(e) => setDurationWeeks(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="border-zinc-700 bg-zinc-800 text-zinc-100"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-400">Start (неделя)</Label>
            <Input
              type="number"
              min={0}
              value={startWeek}
              onChange={(e) => setStartWeek(Math.max(0, parseInt(e.target.value, 10) || 0))}
              className="border-zinc-700 bg-zinc-800 text-zinc-100"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-400">Capacity %</Label>
            <Input
              type="number"
              min={0}
              max={100}
              value={capacityPercent}
              onChange={(e) =>
                setCapacityPercent(Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0)))
              }
              className="border-zinc-700 bg-zinc-800 text-zinc-100"
            />

          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label className="text-zinc-400">Team contributions</Label>
            <div className="rounded border border-zinc-800 bg-zinc-950/40 p-3">
              <TeamContributionsEditor
                contributions={contributions}
                onChange={setContributions}
              />
            </div>
          </div>
          {customColumns.length > 0 && (
            <div className="space-y-2 sm:col-span-2">
              <Label className="text-zinc-400">Пользовательские поля</Label>
              <div className="grid gap-2 sm:grid-cols-2">
                {customColumns.map((col) => (
                  <div key={col.id} className="flex items-center gap-2">
                    <span className="w-24 shrink-0 text-sm text-zinc-500">{col.label}</span>
                    {col.type === "number" && (
                      <Input
                        type="number"
                        min={1}
                        max={5}
                        value={
                          typeof customFields[col.id] === "number"
                            ? (customFields[col.id] as number)
                            : ""
                        }
                        onChange={(e) =>
                          setCustomField(col.id, Math.min(5, Math.max(1, parseInt(e.target.value, 10) || 0)))
                        }
                        className="h-9 border-zinc-700 bg-zinc-800 text-zinc-100"
                      />
                    )}
                    {col.type === "boolean" && (
                      <input
                        type="checkbox"
                        checked={!!customFields[col.id]}
                        onChange={(e) => setCustomField(col.id, e.target.checked)}
                        className="rounded border-zinc-600 bg-zinc-800"
                      />
                    )}
                    {col.type === "select" && (
                      <Select
                        value={String(customFields[col.id] ?? "")}
                        onValueChange={(v) => setCustomField(col.id, v)}
                      >
                        <SelectTrigger className="h-9 border-zinc-700 bg-zinc-800 text-zinc-100">
                          <SelectValue placeholder="—" />
                        </SelectTrigger>
                        <SelectContent>
                          {(col.options ?? []).map((opt) => (
                            <SelectItem key={opt} value={opt}>
                              {opt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="space-y-2 sm:col-span-2">
            <Label className="text-zinc-400">Зависимости</Label>
            <div className="flex flex-wrap gap-2">
              {otherEpics.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => toggleDependency(e.id)}
                  className={cn(
                    "rounded border px-2 py-1 text-xs transition-colors",
                    dependencyIds.includes(e.id)
                      ? "border-zinc-500 bg-zinc-700 text-zinc-100"
                      : "border-zinc-700 bg-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300"
                  )}
                >
                  {e.title.slice(0, 24)}
                  {e.title.length > 24 ? "…" : ""}
                </button>
              ))}
              {otherEpics.length === 0 && (
                <span className="text-xs text-zinc-500">Нет других эпиков</span>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-400">Цвет (hex)</Label>
            <Input
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="#555"
              className="border-zinc-700 bg-zinc-800 text-zinc-100"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm text-zinc-400">
              <input
                type="checkbox"
                checked={locked}
                onChange={(e) => setLocked(e.target.checked)}
                className="rounded border-zinc-600 bg-zinc-800"
              />
              Lock on canvas
            </label>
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
