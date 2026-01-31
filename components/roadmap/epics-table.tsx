"use client";

import { useRef, useEffect, useState, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { EpicEditModal } from "./epic-edit-modal";
import { TeamContributionsEditor } from "./team-contributions-editor";
import { computeEpicScore } from "@/lib/score";
import type {
  Epic,
  EpicsTableConfig,
  Criticality,
  EpicSource,
  EpicCategory,
  EffortScale,
  CapacityTeamKey,
  EpicContribution,
} from "@/lib/types";
import { EPIC_TABLE_SYSTEM_COLUMN_IDS } from "@/lib/types";
import {
  CAPACITY_UNIT_LABELS,
  getDisplayContributions,
  getEpicContributions,
  getTotalCapacity,
  normalizeContributions,
} from "@/lib/contributions";
import { cn } from "@/lib/utils";
import { Pencil, Trash2 } from "lucide-react";

const SOURCES: EpicSource[] = [
  "продакт",
  "фича реквест",
  "руководство",
  "стратегическая",
  "крит",
];
const CATEGORIES: EpicCategory[] = [
  "косметика/ui",
  "фича",
  "баг",
  "перфоманс",
];
const CRITICALITIES: Criticality[] = ["Low", "Medium", "High"];
const EFFORT_OPTIONS: EffortScale[] = [1, 2, 3, 4, 5, "S", "M", "L"];

const MAX_TEXTAREA_ROWS = 3;

const TEAM_SHORT_LABELS: Record<CapacityTeamKey, string> = {
  Frontend: "FE",
  Backend: "BE",
  Design: "Design",
  Mobile: "Mobile",
  Product: "Product",
  Analytics: "Analytics",
};

const resizeTextarea = (el: HTMLTextAreaElement) => {
  const styles = window.getComputedStyle(el);
  const lineHeight = parseFloat(styles.lineHeight || "20");
  const paddingTop = parseFloat(styles.paddingTop || "0");
  const paddingBottom = parseFloat(styles.paddingBottom || "0");
  const maxHeight = lineHeight * MAX_TEXTAREA_ROWS + paddingTop + paddingBottom;

  el.style.height = "auto";
  const nextHeight = Math.min(el.scrollHeight, maxHeight);
  el.style.height = `${nextHeight}px`;
  el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
};

function AutoSizeTextarea({
  value,
  className,
  onInput,
  ...props
}: React.ComponentProps<typeof Textarea>) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (ref.current) {
      resizeTextarea(ref.current);
    }
  }, [value]);

  return (
    <Textarea
      ref={ref}
      value={value}
      rows={1}
      onInput={(event) => {
        resizeTextarea(event.currentTarget);
        onInput?.(event);
      }}
      className={cn(
        "min-h-[1.5rem] max-h-[4.5rem] leading-5 overflow-y-auto",
        className
      )}
      {...props}
    />
  );
}

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getHighlightedParts = (text: string, query: string) => {
  if (!query) return [text];
  const regex = new RegExp(`(${escapeRegExp(query)})`, "ig");
  return text.split(regex);
};

const renderHighlightedText = (text: string, query: string) => {
  if (!query) return <span>{text}</span>;
  const lower = text.toLowerCase();
  const q = query.toLowerCase();
  if (!lower.includes(q)) return <span>{text}</span>;
  const parts = getHighlightedParts(text, query);
  return (
    <span>
      {parts.map((part, index) => {
        const match = part.toLowerCase() === q;
        return match ? (
          <mark
            key={`${part}-${index}`}
            className="rounded bg-yellow-500/40 px-0.5 text-yellow-100"
          >
            {part}
          </mark>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        );
      })}
    </span>
  );
};

function HighlightedTextarea({
  value,
  highlightQuery,
  className,
  onInput,
  onFocus,
  onBlur,
  ...props
}: React.ComponentProps<typeof Textarea> & {
  highlightQuery: string;
}) {
  const [isFocused, setIsFocused] = useState(false);
  const showHighlight = Boolean(highlightQuery) && !isFocused && value;

  return (
    <div className="relative">
      {showHighlight ? (
        <div
          className={cn(
            "pointer-events-none absolute inset-0 whitespace-pre-wrap break-words",
            className
          )}
        >
          {renderHighlightedText(String(value ?? ""), highlightQuery)}
        </div>
      ) : null}
      <AutoSizeTextarea
        value={value}
        onInput={onInput}
        className={cn(
          className,
          showHighlight && "text-transparent caret-transparent"
        )}
        onFocus={(event) => {
          setIsFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setIsFocused(false);
          onBlur?.(event);
        }}
        {...props}
      />
    </div>
  );
}

interface EpicsTableProps {
  epics: Epic[];
  config: EpicsTableConfig;
  onConfigChange: (config: EpicsTableConfig) => void;
  onUpdateEpic: (epic: Epic) => void;
  onRemoveEpic: (id: string) => void;
  searchQuery: string;
}

export function EpicsTable({
  epics,
  config,
  onConfigChange,
  onUpdateEpic,
  onRemoveEpic,
  searchQuery,
}: EpicsTableProps) {
  // #region agent log
  fetch("http://127.0.0.1:7242/ingest/618e8be8-70da-405b-bfea-587bc2b448cd", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: "debug-session",
      runId: "baseline",
      hypothesisId: "H3",
      location: "components/roadmap/epics-table.tsx:139",
      message: "EpicsTable render",
      data: {
        epicsCount: epics.length,
        visibleCols: config.visibleColumnIds.length,
        hasOnConfigChange: typeof onConfigChange === "function",
      },
      timestamp: Date.now(),
    }),
  }).catch(() => {});
  // #endregion
  const [editEpic, setEditEpic] = useState<Epic | null>(null);
  const [fixedPopover, setFixedPopover] = useState<{
    epicId: string;
    anchor: "teams" | "capacity";
    left: number;
    top: number;
    maxHeight: number;
  } | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!fixedPopover) return;
    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (popoverRef.current && target && !popoverRef.current.contains(target)) {
        setFixedPopover(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFixedPopover(null);
    };
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [fixedPopover]);

  const openFixedPopover = (
    event: React.MouseEvent<HTMLElement>,
    epicId: string,
    anchor: "teams" | "capacity"
  ) => {
    event.stopPropagation();
    if (fixedPopover?.epicId === epicId && fixedPopover.anchor === anchor) {
      setFixedPopover(null);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const width = 360;
    const left = Math.max(
      12,
      Math.min(rect.right - width - 24, window.innerWidth - width - 12)
    );
    const top = Math.min(rect.bottom + 8, window.innerHeight - 12);
    const maxHeight = Math.max(160, window.innerHeight - top - 12);
    setFixedPopover({ epicId, anchor, left, top, maxHeight });
  };

  const sortedEpics = useMemo(() => {
    return [...epics].sort((a, b) => {
      const scoreA = computeEpicScore(a) ?? -1;
      const scoreB = computeEpicScore(b) ?? -1;
      return scoreB - scoreA;
    });
  }, [epics]);

  const visibleSystemIds = config.visibleColumnIds.filter((id) =>
    EPIC_TABLE_SYSTEM_COLUMN_IDS.includes(id as (typeof EPIC_TABLE_SYSTEM_COLUMN_IDS)[number])
  );
  const getScoreHeat = (score: number | null) => {
    if (score === null) return "bg-zinc-700/20 text-zinc-500";
    if (score >= 8) return "bg-zinc-300 text-zinc-900 font-semibold";
    if (score >= 5) return "bg-zinc-500/30 text-zinc-200";
    if (score >= 0) return "bg-zinc-600/20 text-zinc-400";
    return "bg-zinc-700/20 text-zinc-500";
  };

  const getCategoryBadgeClass = (category?: EpicCategory) => {
    switch (category) {
      case "фича":
        return "bg-blue-500/20 text-blue-200 border-blue-500/30";
      case "перфоманс":
        return "bg-violet-500/20 text-violet-200 border-violet-500/30";
      case "косметика/ui":
        return "bg-teal-500/20 text-teal-200 border-teal-500/30";
      case "баг":
        return "bg-red-500/20 text-red-200 border-red-500/30";
      default:
        return "bg-muted/30 text-muted-foreground border-border";
    }
  };

  const getCriticalityBadgeClass = (c?: Criticality) => {
    if (c === "High") return "bg-red-500/20 text-red-200 border-red-500/30";
    if (c === "Medium") return "bg-amber-500/20 text-amber-200 border-amber-500/30";
    return "bg-green-500/20 text-green-200 border-green-500/30";
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      <div className="flex-1 overflow-x-auto overflow-y-auto">
        <Table className="min-w-[1600px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead
                className={cn(
                  "sticky left-0 z-[1] w-[320px] min-w-[280px] border-r border-border bg-muted/30 px-3 py-2 text-left text-muted-foreground shadow-[4px_0_8px_-2px_rgba(0,0,0,0.08)] backdrop-blur"
                )}
              >
                Эпик / Задача
              </TableHead>
              {visibleSystemIds.map((id) => (
                <TableHead
                  key={id}
                  className={cn(
                    "px-3 py-2 text-muted-foreground",
                    id === "problem" && "w-[440px] min-w-[360px]",
                    id === "solution" && "w-[440px] min-w-[360px]",
                    id === "source" && "w-[230px] min-w-[200px]",
                    id === "category" && "w-[190px] min-w-[160px]",
                    (id === "effort" || id === "impact" || id === "criticality") &&
                      "w-[140px] min-w-[120px]",
                    id === "teams" && "w-[220px] min-w-[180px]",
                    id === "capacityTotal" && "w-[160px] min-w-[140px]"
                  )}
                >
                  {id === "problem" && "Проблема"}
                  {id === "solution" && "Решение"}
                  {id === "source" && "Источник"}
                  {id === "category" && "Категория"}
                  {id === "effort" && "Effort"}
                  {id === "impact" && "Impact"}
                  {id === "criticality" && "Criticality"}
                  {id === "teams" && "Команды"}
                  {id === "capacityTotal" && "Capacity (total)"}
                </TableHead>
              ))}
              <TableHead
                className={cn(
                  "sticky right-[96px] z-[2] w-[96px] min-w-[96px] border-l border-border bg-muted/30 px-2 py-2 text-right text-muted-foreground shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.08)] backdrop-blur whitespace-nowrap"
                )}
              >
                Score
              </TableHead>
              <TableHead
                className={cn(
                  "sticky right-0 z-[3] w-[96px] min-w-[96px] border-l border-border bg-muted/30 px-2 text-right text-muted-foreground shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.08)] backdrop-blur"
                )}
              >
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedEpics.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={2 + visibleSystemIds.length}
                  className="py-8 text-center text-muted-foreground"
                >
                  {normalizedQuery
                    ? "Нет совпадений по поиску."
                    : "Нет эпиков для отображения."}
                </TableCell>
              </TableRow>
            ) : (
              sortedEpics.map((epic) => {
                const score = computeEpicScore(epic);
                const contributions = getEpicContributions(epic);
                const displayContributions = getDisplayContributions(epic);
                const totalCapacity = getTotalCapacity(epic);
                const isTeamsPopoverOpen =
                  fixedPopover?.epicId === epic.id &&
                  fixedPopover.anchor === "teams";
                const isCapacityPopoverOpen =
                  fixedPopover?.epicId === epic.id &&
                  fixedPopover.anchor === "capacity";
                const teamOverflow =
                  displayContributions.length > 4
                    ? displayContributions.length - 4
                    : 0;
                const teamTitle = displayContributions
                  .map(
                    (c) =>
                      `${c.team}: ${c.capacity}${CAPACITY_UNIT_LABELS[c.unit]}`
                  )
                  .join("\n");
                const handleContributionsChange = (
                  next: EpicContribution[]
                ) => {
                  onUpdateEpic({
                    ...epic,
                    contributions: normalizeContributions(next),
                  });
                };
                return (
                  <TableRow
                    key={epic.id}
                    className="transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                  >
                    <TableCell
                      className={cn(
                        "sticky left-0 z-[1] w-[320px] min-w-[280px] align-top border-r border-border bg-muted/30 px-3 py-2 shadow-[4px_0_8px_-2px_rgba(0,0,0,0.08)] backdrop-blur"
                      )}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <HighlightedTextarea
                        value={epic.title}
                        onChange={(e) =>
                          onUpdateEpic({ ...epic, title: e.target.value })
                        }
                        className="w-full resize-none border-0 bg-transparent px-0 py-1 text-foreground shadow-none focus-visible:ring-1 focus-visible:ring-ring whitespace-normal break-words"
                        placeholder="Название"
                        highlightQuery={normalizedQuery}
                      />
                    </TableCell>
                    {visibleSystemIds.includes("problem") && (
                      <TableCell
                        className="w-[440px] min-w-[360px] align-top px-3 py-2 whitespace-normal break-words"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <HighlightedTextarea
                          value={epic.problem ?? ""}
                          onChange={(e) =>
                            onUpdateEpic({
                              ...epic,
                              problem: e.target.value || undefined,
                            })
                          }
                          className="w-full resize-none border-0 bg-transparent px-2 py-1 text-sm text-muted-foreground shadow-none focus-visible:ring-1 focus-visible:ring-ring whitespace-normal break-words"
                          placeholder="—"
                          highlightQuery={normalizedQuery}
                        />
                      </TableCell>
                    )}
                    {visibleSystemIds.includes("solution") && (
                      <TableCell
                        className="w-[440px] min-w-[360px] align-top px-3 py-2 whitespace-normal break-words"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <HighlightedTextarea
                          value={epic.solution ?? ""}
                          onChange={(e) =>
                            onUpdateEpic({
                              ...epic,
                              solution: e.target.value || undefined,
                            })
                          }
                          className="w-full resize-none border-0 bg-transparent px-2 py-1 text-sm text-muted-foreground shadow-none focus-visible:ring-1 focus-visible:ring-ring whitespace-normal break-words"
                          placeholder="—"
                          highlightQuery={normalizedQuery}
                        />
                      </TableCell>
                    )}
                    {visibleSystemIds.includes("source") && (
                      <TableCell
                        className="w-[230px] min-w-[200px] align-middle px-3 py-2 whitespace-normal break-words"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Select
                          value={epic.source ?? "none"}
                          onValueChange={(v) =>
                            onUpdateEpic({
                              ...epic,
                              source:
                                v === "none"
                                  ? undefined
                                  : (v as Epic["source"]),
                            })
                          }
                        >
                          <SelectTrigger className="h-8 min-w-[100px] border-0 bg-transparent shadow-none focus:ring-1 focus:ring-zinc-600">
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
                      </TableCell>
                    )}
                    {visibleSystemIds.includes("category") && (
                      <TableCell
                        className="w-[190px] min-w-[160px] align-middle px-3 py-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Select
                          value={epic.category ?? "none"}
                          onValueChange={(v) =>
                            onUpdateEpic({
                              ...epic,
                              category:
                                v === "none"
                                  ? undefined
                                  : (v as Epic["category"]),
                            })
                          }
                        >
                          <SelectTrigger className="h-8 min-w-[90px] border-0 bg-transparent shadow-none focus:ring-1 focus:ring-zinc-600">
                            {epic.category ? (
                              <Badge
                                variant="secondary"
                                className={cn(
                                  "border",
                                  getCategoryBadgeClass(epic.category)
                                )}
                              >
                                {epic.category}
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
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
                      </TableCell>
                    )}
                    {visibleSystemIds.includes("effort") && (
                      <TableCell
                        className="w-[140px] min-w-[120px] align-middle px-3 py-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Select
                          value={String(epic.effort)}
                          onValueChange={(v) =>
                            onUpdateEpic({
                              ...epic,
                              effort: ["S", "M", "L"].includes(v)
                                ? (v as "S" | "M" | "L")
                                : (Number(v) as 1 | 2 | 3 | 4 | 5),
                            })
                          }
                        >
                          <SelectTrigger className="h-8 w-16 border-0 bg-transparent shadow-none focus:ring-1 focus:ring-zinc-600">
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
                      </TableCell>
                    )}
                    {visibleSystemIds.includes("impact") && (
                      <TableCell
                        className="w-[140px] min-w-[120px] align-middle px-3 py-2 text-muted-foreground"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Select
                          value={String(epic.impact)}
                          onValueChange={(v) =>
                            onUpdateEpic({
                              ...epic,
                              impact: Number(v) as 1 | 2 | 3 | 4 | 5,
                            })
                          }
                        >
                          <SelectTrigger className="h-8 w-14 border-0 bg-transparent shadow-none focus:ring-1 focus:ring-zinc-600">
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
                      </TableCell>
                    )}
                    {visibleSystemIds.includes("criticality") && (
                      <TableCell
                        className="w-[140px] min-w-[120px] align-middle px-3 py-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Select
                          value={epic.criticality}
                          onValueChange={(v) =>
                            onUpdateEpic({
                              ...epic,
                              criticality: v as Criticality,
                            })
                          }
                        >
                          <SelectTrigger className="h-8 min-w-[90px] border-0 bg-transparent shadow-none focus:ring-1 focus:ring-zinc-600">
                            <Badge
                              variant="secondary"
                              className={cn(
                                "border",
                                getCriticalityBadgeClass(epic.criticality)
                              )}
                            >
                              {epic.criticality}
                            </Badge>
                          </SelectTrigger>
                          <SelectContent>
                            {CRITICALITIES.map((c) => (
                              <SelectItem key={c} value={c}>
                                {c}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                    )}
                    {visibleSystemIds.includes("teams") && (
                      <TableCell
                        className="w-[220px] min-w-[180px] align-middle px-3 py-2 text-sm"
                        title={teamTitle || "Команды не заданы"}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="flex w-full items-center justify-start gap-1 text-left"
                          onClick={(event) =>
                            openFixedPopover(event, epic.id, "teams")
                          }
                        >
                          {displayContributions.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-1">
                              {displayContributions.slice(0, 4).map((c) => (
                                <span
                                  key={c.team}
                                  className="rounded-full border border-zinc-700 bg-zinc-900/60 px-2 py-0.5 text-xs text-zinc-300"
                                >
                                  {TEAM_SHORT_LABELS[c.team] ?? c.team}
                                </span>
                              ))}
                              {teamOverflow > 0 && (
                                <span className="rounded-full border border-zinc-700 bg-zinc-900/60 px-2 py-0.5 text-xs text-zinc-300">
                                  +{teamOverflow}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </button>
                        {isTeamsPopoverOpen &&
                          fixedPopover &&
                          createPortal(
                            <div
                              ref={popoverRef}
                              className="fixed z-50 w-[360px] rounded-md border border-zinc-800 bg-zinc-900 p-3 text-zinc-100 shadow-lg outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
                              style={{
                                left: fixedPopover.left,
                                top: fixedPopover.top,
                                maxHeight: fixedPopover.maxHeight,
                              }}
                              data-state="open"
                              onClick={(event) => event.stopPropagation()}
                            >
                              <div className="max-h-full overflow-y-auto">
                                <TeamContributionsEditor
                                  contributions={contributions}
                                  onChange={handleContributionsChange}
                                  compact
                                />
                              </div>
                            </div>,
                            document.body
                          )}
                      </TableCell>
                    )}
                    {visibleSystemIds.includes("capacityTotal") && (
                      <TableCell
                        className="w-[160px] min-w-[140px] align-middle px-3 py-2 text-muted-foreground"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="flex w-full items-center justify-start text-left"
                          onClick={(event) =>
                            openFixedPopover(event, epic.id, "capacity")
                          }
                        >
                          <span className="tabular-nums">
                            Σ {totalCapacity.total}
                            {CAPACITY_UNIT_LABELS[totalCapacity.unit]}
                          </span>
                        </button>
                        {isCapacityPopoverOpen &&
                          fixedPopover &&
                          createPortal(
                            <div
                              ref={popoverRef}
                              className="fixed z-50 w-[360px] rounded-md border border-zinc-800 bg-zinc-900 p-3 text-zinc-100 shadow-lg outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
                              style={{
                                left: fixedPopover.left,
                                top: fixedPopover.top,
                                maxHeight: fixedPopover.maxHeight,
                              }}
                              data-state="open"
                              onClick={(event) => event.stopPropagation()}
                            >
                              <div className="max-h-full overflow-y-auto">
                                <TeamContributionsEditor
                                  contributions={contributions}
                                  onChange={handleContributionsChange}
                                  compact
                                />
                              </div>
                            </div>,
                            document.body
                          )}
                      </TableCell>
                    )}
                    <TableCell
                      className={cn(
                        "sticky right-[96px] z-[2] w-[96px] min-w-[96px] align-middle border-l border-border bg-muted/30 px-2 py-2 text-right shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.08)] backdrop-blur whitespace-nowrap"
                      )}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span
                        className={cn(
                          "inline-flex rounded px-2 py-0.5 text-sm tabular-nums",
                          getScoreHeat(score)
                        )}
                      >
                        {score}
                      </span>
                    </TableCell>
                    <TableCell
                      className={cn(
                        "sticky right-0 z-[3] w-[96px] min-w-[96px] align-middle border-l border-border bg-muted/30 px-2 py-2 text-right shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.08)] backdrop-blur"
                      )}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-end gap-0.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:bg-muted hover:text-foreground"
                          onClick={() => setEditEpic(epic)}
                          title="Редактировать в модалке"
                          aria-label="Редактировать"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:bg-muted hover:text-destructive"
                          onClick={() => {
                            if (window.confirm("Удалить этот эпик?")) {
                              onRemoveEpic(epic.id);
                            }
                          }}
                          title="Удалить"
                          aria-label="Удалить"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <EpicEditModal
        open={!!editEpic}
        onOpenChange={(open) => !open && setEditEpic(null)}
        epic={editEpic}
        allEpics={epics}
        customColumns={[]}
        onSave={(updated) => {
          onUpdateEpic(updated);
          setEditEpic(null);
        }}
      />
    </div>
  );
}
