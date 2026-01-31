import type { CapacityUnit, Epic, EpicContribution, CapacityTeamKey } from "./types";
import { CAPACITY_TEAM_KEYS, CAPACITY_UNITS } from "./types";

export const DEFAULT_CAPACITY_UNIT: CapacityUnit = "hours";

export const CAPACITY_UNIT_LABELS: Record<CapacityUnit, string> = {
  hours: "h",
  "person-days": "d",
  weeks: "w",
};

export function normalizeContributions(
  contributions?: EpicContribution[]
): EpicContribution[] {
  if (!Array.isArray(contributions)) return [];
  return contributions
    .map((c) => ({
      team: c.team,
      capacity: Number.isFinite(c.capacity) ? c.capacity : Number(c.capacity) || 0,
      unit: CAPACITY_UNITS.includes(c.unit as CapacityUnit)
        ? c.unit
        : DEFAULT_CAPACITY_UNIT,
      ...(c.role ? { role: c.role } : {}),
    }))
    .filter((c) => CAPACITY_TEAM_KEYS.includes(c.team as CapacityTeamKey));
}

export function getContributionsUnit(
  contributions?: EpicContribution[]
): CapacityUnit {
  const normalized = normalizeContributions(contributions);
  return normalized[0]?.unit ?? DEFAULT_CAPACITY_UNIT;
}

export function getEpicContributions(epic: Epic): EpicContribution[] {
  const normalized = normalizeContributions(epic.contributions);
  if (normalized.length > 0) return normalized;
  const fallbackTeam = epic.team as CapacityTeamKey;
  if (epic.team !== "ALL" && CAPACITY_TEAM_KEYS.includes(fallbackTeam)) {
    const capacity = Math.max(0, Number(epic.capacityPercent) || 0);
    if (capacity > 0) {
      return [
        {
          team: fallbackTeam,
          capacity,
          unit: DEFAULT_CAPACITY_UNIT,
        },
      ];
    }
  }
  return [];
}

export function getDisplayContributions(epic: Epic): EpicContribution[] {
  return getEpicContributions(epic).filter((c) => c.capacity > 0);
}

export function getPrimaryTeam(epic: Epic): CapacityTeamKey | undefined {
  const contributions = getDisplayContributions(epic);
  if (!contributions.length) return undefined;
  return contributions.reduce((max, current) =>
    current.capacity > max.capacity ? current : max
  ).team;
}

export function getTotalCapacity(epic: Epic): {
  total: number;
  unit: CapacityUnit;
} {
  const contributions = getDisplayContributions(epic);
  const unit = contributions[0]?.unit ?? DEFAULT_CAPACITY_UNIT;
  const total = contributions.reduce((sum, c) => sum + c.capacity, 0);
  return { total, unit };
}

export function getCollaborationPenalty(epic: Epic): number {
  const contributions = getDisplayContributions(epic);
  const uniqueTeams = new Set(contributions.map((c) => c.team));
  return Math.max(0, uniqueTeams.size - 1);
}
