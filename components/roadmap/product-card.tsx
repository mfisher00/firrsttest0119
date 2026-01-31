"use client";

import { useState, useMemo, useEffect } from "react";
import { useRoadmap } from "@/app/roadmap-context";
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
import {
  formatTimeHorizonLabel,
  getCapacitySummary,
} from "@/lib/utils";
import type { PlanningParams, TimeHorizon, CapacityTeamKey } from "@/lib/types";
import { CAPACITY_TEAM_KEYS } from "@/lib/types";
import { Pencil } from "lucide-react";

const PERIOD_OPTIONS: { value: TimeHorizon; label: string }[] = [
  { value: "1 month", label: "1 месяц" },
  { value: "3 months", label: "3 месяца" },
  { value: "6 months", label: "6 месяцев" },
  { value: "12 months", label: "1 год" },
  { value: "Q1", label: "Q1" },
  { value: "Q2", label: "Q2" },
  { value: "Q3", label: "Q3" },
  { value: "Q4", label: "Q4" },
];

export function ProductCard() {
  const { params, setParams } = useRoadmap();
  const [modalOpen, setModalOpen] = useState(false);

  const summary = useMemo(
    () => getCapacitySummary(params.teamCapacityHours),
    [params.teamCapacityHours]
  );

  const teamsLabel =
    summary.teamCount > 0
      ? `${summary.teamNames.join(" · ")} (${summary.teamCount} ${summary.teamCount === 1 ? "команда" : summary.teamCount < 5 ? "команды" : "команд"})`
      : "—";

  return (
    <>
      <div className="relative w-full rounded-lg border border-zinc-800 bg-zinc-900/90 px-5 py-4 text-zinc-200">
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="absolute right-3 top-3 rounded p-1.5 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300"
          title="Редактировать параметры продукта"
          aria-label="Редактировать параметры продукта"
        >
          <Pencil className="h-4 w-4" />
        </button>

        <h2 className="pr-10 text-xl font-semibold text-zinc-100">
          {params.productName || "Без названия"}
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          {formatTimeHorizonLabel(params.timeHorizon)}
        </p>
        {params.primaryGoal ? (
          <p className="mt-2 line-clamp-2 text-sm text-zinc-400">
            {params.primaryGoal}
          </p>
        ) : null}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="text-zinc-500">
            Общая capacity:{" "}
            <span className="text-zinc-300">
              {summary.totalHours > 0 ? `${summary.totalHours.toLocaleString("ru-RU")} ч` : "—"}
            </span>
          </span>
          <span className="text-zinc-500">
            Команды: <span className="text-zinc-300">{teamsLabel}</span>
          </span>
        </div>
      </div>

      <ProductEditModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        params={params}
        onSave={(next) => {
          setParams(next);
          setModalOpen(false);
        }}
      />
    </>
  );
}

function ProductEditModal({
  open,
  onOpenChange,
  params,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  params: PlanningParams;
  onSave: (params: PlanningParams) => void;
}) {
  const [name, setName] = useState(params.productName);
  const [timeHorizon, setTimeHorizon] = useState<TimeHorizon>(params.timeHorizon);
  const [goal, setGoal] = useState(params.primaryGoal);
  const [hours, setHours] = useState<Partial<Record<CapacityTeamKey, number>>>(
    () => ({ ...params.teamCapacityHours })
  );

  useEffect(() => {
    if (open) {
      setName(params.productName);
      setTimeHorizon(params.timeHorizon);
      setGoal(params.primaryGoal);
      setHours({ ...params.teamCapacityHours });
    }
  }, [open, params.productName, params.timeHorizon, params.primaryGoal, params.teamCapacityHours]);

  const totalHours = useMemo(() => {
    let sum = 0;
    for (const key of CAPACITY_TEAM_KEYS) {
      const v = hours[key];
      if (typeof v === "number" && v > 0) sum += v;
    }
    return sum;
  }, [hours]);

  const teamCount = useMemo(() => {
    return CAPACITY_TEAM_KEYS.filter(
      (k) => typeof hours[k] === "number" && (hours[k] as number) > 0
    ).length;
  }, [hours]);

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setName(params.productName);
      setTimeHorizon(params.timeHorizon);
      setGoal(params.primaryGoal);
      setHours({ ...params.teamCapacityHours });
    }
    onOpenChange(next);
  };

  const handleSave = () => {
    const next: PlanningParams = {
      ...params,
      productName: name.trim() || params.productName,
      timeHorizon,
      primaryGoal: goal.trim(),
      teamCapacityHours: { ...hours },
    };
    onSave(next);
  };

  const setHour = (key: CapacityTeamKey, value: string) => {
    setHours((prev) => {
      const next = { ...prev };
      if (value === "") {
        delete next[key];
        return next;
      }
      const num = Math.max(0, parseInt(value, 10) || 0);
      next[key] = num;
      return next;
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-w-lg border-zinc-800 bg-zinc-900 text-zinc-100"
      >
        <DialogHeader>
          <DialogTitle className="text-zinc-100">
            Редактировать параметры продукта
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="space-y-2">
            <Label className="text-zinc-400">Название продукта</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border-zinc-700 bg-zinc-800 text-zinc-100 placeholder:text-zinc-500"
              placeholder="Название"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-400">Период планирования</Label>
            <Select
              value={timeHorizon}
              onValueChange={(v) => setTimeHorizon(v as TimeHorizon)}
            >
              <SelectTrigger className="border-zinc-700 bg-zinc-800 text-zinc-100">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PERIOD_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-400">Цель периода</Label>
            <Textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              rows={3}
              className="resize-none border-zinc-700 bg-zinc-800 text-zinc-100 placeholder:text-zinc-500"
              placeholder="1–3 строки"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-400">Capacity по командам (чел-часы)</Label>
            <div className="grid grid-cols-2 gap-2">
              {CAPACITY_TEAM_KEYS.map((key) => (
                <div key={key} className="flex items-center gap-2">
                  <span className="w-24 shrink-0 text-sm text-zinc-500">{key}</span>
                  <Input
                    type="number"
                    min={0}
                    value={hours[key] ?? ""}
                    onChange={(e) => setHour(key, e.target.value)}
                    placeholder="0"
                    className="h-9 border-zinc-700 bg-zinc-800 text-zinc-100"
                  />
                </div>
              ))}
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              Общая capacity: {totalHours.toLocaleString("ru-RU")} ч · Команд: {teamCount}
            </p>
          </div>
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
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
