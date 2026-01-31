import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { CapacityTeamKey, Phase, TimeHorizon } from "./types";
import { CAPACITY_TEAM_KEYS } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const HORIZON_WEEKS: Record<TimeHorizon, number> = {
  "1 month": 4,
  "3 months": 12,
  "6 months": 24,
  "12 months": 52,
  Q1: 13,
  Q2: 13,
  Q3: 13,
  Q4: 13,
};

const HORIZON_LABELS: Record<TimeHorizon, string> = {
  "1 month": "1 месяц",
  "3 months": "3 месяца",
  "6 months": "6 месяцев",
  "12 months": "1 год",
  Q1: "Q1",
  Q2: "Q2",
  Q3: "Q3",
  Q4: "Q4",
};

export function getWeeksFromHorizon(horizon: TimeHorizon): number {
  return HORIZON_WEEKS[horizon];
}

export function getPhaseFromWeek(week: number, horizon: TimeHorizon): Phase {
  const totalWeeks = getWeeksFromHorizon(horizon);
  const third = Math.max(1, Math.floor(totalWeeks / 3));
  if (week < third) return "Now";
  if (week < third * 2) return "Next";
  return "Later";
}

export function formatTimeHorizonLabel(horizon: TimeHorizon): string {
  return HORIZON_LABELS[horizon];
}

export function getCapacitySummary(
  teamCapacityHours?: Partial<Record<CapacityTeamKey, number>>
): {
  totalHours: number;
  teamNames: string[];
  teamCount: number;
} {
  if (!teamCapacityHours) {
    return { totalHours: 0, teamNames: [], teamCount: 0 };
  }
  const teamNames = CAPACITY_TEAM_KEYS.filter((k) => {
    const value = teamCapacityHours[k];
    return typeof value === "number" && value > 0;
  });
  const totalHours = teamNames.reduce((sum, k) => {
    return sum + (teamCapacityHours[k] ?? 0);
  }, 0);
  return {
    totalHours,
    teamNames,
    teamCount: teamNames.length,
  };
}
