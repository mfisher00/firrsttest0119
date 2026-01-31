import type {
  Roadmap,
  Epic,
  PlanningParams,
  RoadmapInput,
  CapacityTeamKey,
  CapacityUnit,
  CapacityRole,
} from "./types";
import { CAPACITY_TEAM_KEYS } from "./types";
import { DEFAULT_CAPACITY_UNIT, normalizeContributions } from "./contributions";

/** Миграция старых данных из localStorage (input + старый Epic) в новый Roadmap */
export function migrateStoredRoadmap(raw: unknown): Roadmap | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const input = (r.input ?? r.params) as RoadmapInput | PlanningParams | undefined;
  if (!input || typeof input.productName !== "string") return null;

  const inp = input as RoadmapInput & PlanningParams;
  const params: PlanningParams = {
    productName: input.productName,
    productType: inp.productType ?? "B2B",
    timeHorizon: inp.timeHorizon ?? "6 months",
    primaryGoal: inp.primaryGoal ?? "",
    constraints: inp.constraints ?? "",
    existingModules: Array.isArray(input.existingModules) ? input.existingModules : [],
    teamCapacityHours:
      typeof inp.teamCapacityHours === "object" && inp.teamCapacityHours !== null
        ? inp.teamCapacityHours
        : undefined,
  };

  const rawEpics = ((r.epics as unknown[]) ?? []) as Record<string, unknown>[];
  const epics: Epic[] = rawEpics.map((e, i) => migrateEpic(e, i));

  return {
    params,
    epics,
    milestones: Array.isArray(r.milestones) ? (r.milestones as Roadmap["milestones"]) : [],
    risks: Array.isArray(r.risks) ? (r.risks as string[]) : [],
    assumptions: Array.isArray(r.assumptions) ? (r.assumptions as string[]) : [],
    metrics: Array.isArray(r.metrics) ? (r.metrics as Roadmap["metrics"]) : [],
    updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : new Date().toISOString(),
  };
}

function migrateEpic(raw: Record<string, unknown>, index: number): Epic {
  const id = typeof raw.id === "string" ? raw.id : `epic-${index}-${Date.now()}`;
  const title = typeof raw.title === "string" ? raw.title : "Без названия";
  const goal =
    typeof raw.goal === "string"
      ? raw.goal
      : typeof raw.objective === "string"
        ? raw.objective
        : "";
  const impact = [1, 2, 3, 4, 5].includes(Number(raw.impact))
    ? (Number(raw.impact) as 1 | 2 | 3 | 4 | 5)
    : 3;
  const effortRaw = raw.effort;
  const effort: Epic["effort"] =
    typeof effortRaw === "string" && ["S", "M", "L"].includes(effortRaw)
      ? (effortRaw as "S" | "M" | "L")
      : [1, 2, 3, 4, 5].includes(Number(effortRaw))
        ? (Number(effortRaw) as 1 | 2 | 3 | 4 | 5)
        : 3;
  const durationWeeks = Number(raw.durationWeeks) || 2;
  const startWeek = Number(raw.startWeek) || 0;
  const status =
    typeof raw.status === "string" && ["planned", "unplanned"].includes(raw.status)
      ? (raw.status as Epic["status"])
      : "planned";
  const team =
    typeof raw.team === "string" &&
    ["Frontend", "Backend", "Mobile", "ALL"].includes(raw.team)
      ? (raw.team as Epic["team"])
      : "ALL";
  const capacityPercent = Math.min(100, Math.max(0, Number(raw.capacityPercent) || 50));
  const rawContributions = Array.isArray(raw.contributions)
    ? (raw.contributions as Record<string, unknown>[])
    : [];
  const parsedContributions = normalizeContributions(
    rawContributions.map((c) => ({
      team: c.team as CapacityTeamKey,
      capacity: Number(c.capacity) || 0,
      unit:
        typeof c.unit === "string"
          ? (c.unit as CapacityUnit)
          : DEFAULT_CAPACITY_UNIT,
      role:
        typeof c.role === "string"
          ? (c.role as CapacityRole)
          : undefined,
    }))
  );
  const fallbackContribution =
    team !== "ALL" && CAPACITY_TEAM_KEYS.includes(team as CapacityTeamKey)
      ? [
          {
            team: team as CapacityTeamKey,
            capacity: capacityPercent,
            unit: DEFAULT_CAPACITY_UNIT,
          },
        ]
      : [];
  const contributions =
    parsedContributions.length > 0 ? parsedContributions : fallbackContribution;
  const criticality =
    typeof raw.criticality === "string" &&
    ["Low", "Medium", "High"].includes(raw.criticality)
      ? (raw.criticality as Epic["criticality"])
      : "Medium";
  const dependencyIds = Array.isArray(raw.dependencyIds)
    ? (raw.dependencyIds as string[]).filter((x) => typeof x === "string")
    : [];
  const color = typeof raw.color === "string" ? raw.color : undefined;
  const locked = Boolean(raw.locked);
  const phase =
    typeof raw.phase === "string" && ["Now", "Next", "Later"].includes(raw.phase)
      ? (raw.phase as Epic["phase"])
      : undefined;
  const problem = typeof raw.problem === "string" ? raw.problem : undefined;
  const solution = typeof raw.solution === "string" ? raw.solution : undefined;
  const source =
    typeof raw.source === "string" &&
    ["продакт", "фича реквест", "руководство", "стратегическая", "крит"].includes(raw.source)
      ? (raw.source as Epic["source"])
      : undefined;
  const category =
    typeof raw.category === "string" &&
    ["косметика/ui", "фича", "баг", "перфоманс"].includes(raw.category)
      ? (raw.category as Epic["category"])
      : undefined;
  const urgency =
    typeof raw.urgency === "string" && ["да", "нет"].includes(raw.urgency)
      ? (raw.urgency as Epic["urgency"])
      : undefined;
  const ease = [1, 2, 3, 4, 5].includes(Number(raw.ease))
    ? (Number(raw.ease) as 1 | 2 | 3 | 4 | 5)
    : undefined;
  const customFields =
    typeof raw.customFields === "object" && raw.customFields !== null
      ? (raw.customFields as Epic["customFields"])
      : undefined;

  return {
    id,
    title,
    goal,
    impact,
    effort,
    durationWeeks,
    startWeek,
    status,
    team,
    capacityPercent,
    criticality,
    dependencyIds,
    ...(contributions.length > 0 && { contributions }),
    ...(problem !== undefined && { problem }),
    ...(solution !== undefined && { solution }),
    ...(source && { source }),
    ...(category && { category }),
    ...(urgency && { urgency }),
    ...(ease && { ease }),
    ...(customFields && { customFields }),
    ...(color && { color }),
    ...(locked && { locked }),
    ...(phase && { phase }),
  };
}
