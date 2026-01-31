export type ProductType = "B2B" | "B2C" | "Internal";

export type TimeHorizon =
  | "1 month"
  | "3 months"
  | "6 months"
  | "12 months"
  | "Q1"
  | "Q2"
  | "Q3"
  | "Q4";

/** Фаза на Canvas — вычисляется по startWeek и горизонту или задаётся вручную */
export type Phase = "Now" | "Next" | "Later";

export type TeamStream = "Frontend" | "Backend" | "Mobile" | "ALL";

export type EffortScale = 1 | 2 | 3 | 4 | 5 | "S" | "M" | "L";

export type Criticality = "Low" | "Medium" | "High";
export type Priority = "P0" | "P1" | "P2";
export type EpicStatus = "planned" | "unplanned";

/** Источник эпика */
export type EpicSource =
  | "продакт"
  | "фича реквест"
  | "руководство"
  | "стратегическая"
  | "крит";

/** Категория эпика */
export type EpicCategory =
  | "косметика/ui"
  | "фича"
  | "баг"
  | "перфоманс";

/** Срочность */
export type EpicUrgency = "да" | "нет";

export type ScoreFieldId = "impact" | "ease";
export type ScoreOperation = "multiply";

export interface ScoreFormulaConfig {
  operation: ScoreOperation;
  fields: ScoreFieldId[];
}

/** Тип пользовательского столбца */
export type CustomColumnType = "number" | "select" | "boolean";

/** Определение пользовательского столбца (имя, тип, вклад в скор) */
export interface CustomColumnDef {
  id: string;
  label: string;
  type: CustomColumnType;
  /** Вклад в Score: +X, −X или множитель (умножается на значение 1–5) */
  scoreImpact: number;
  /** Для type "select" — варианты через запятую или массив */
  options?: string[];
}

/** Конфиг видимости и пользовательских столбцов таблицы эпиков */
export interface EpicsTableConfig {
  /** id столбцов, которые показывать (кроме sticky). */
  visibleColumnIds: string[];
  customColumns: CustomColumnDef[];
}

export const CAPACITY_UNITS = ["hours", "person-days", "weeks"] as const;
export type CapacityUnit = (typeof CAPACITY_UNITS)[number];

export type CapacityRole = "Primary" | "Support" | "Review";

/** Роли для capacity (чел-часы). Опционально. */
export const CAPACITY_TEAM_KEYS = [
  "Frontend",
  "Backend",
  "Product",
  "Analytics",
  "Design",
  "Mobile",
] as const;
export type CapacityTeamKey = (typeof CAPACITY_TEAM_KEYS)[number];

export interface EpicContribution {
  team: CapacityTeamKey;
  capacity: number;
  unit: CapacityUnit;
  role?: CapacityRole;
}

export interface PlanningParams {
  productName: string;
  productType: ProductType;
  timeHorizon: TimeHorizon;
  primaryGoal: string;
  constraints: string;
  existingModules: string[];
  /** Capacity по командам в человеко-часах. Опционально. */
  teamCapacityHours?: Partial<Record<CapacityTeamKey, number>>;
}

/** Системные id столбцов таблицы эпиков (не sticky) */
export const EPIC_TABLE_SYSTEM_COLUMN_IDS = [
  "problem",
  "solution",
  "source",
  "category",
  "urgency",
  "impact",
  "ease",
] as const;

/** Эпик — основная единица планирования. Roadmap строится из эпиков. */
export interface Epic {
  id: string;
  title: string;
  /** Краткая цель (1 строка) */
  goal: string;
  /** Проблема (продуктовый анализ) */
  problem?: string;
  /** Решение (продуктовый анализ) */
  solution?: string;
  /** Источник */
  source?: EpicSource;
  /** Категория */
  category?: EpicCategory;
  /** Требует срочности: да / нет */
  urgency?: EpicUrgency;
  /** Impact / Value 1–5 */
  impact: 1 | 2 | 3 | 4 | 5;
  /** Лёгкость реализации 1–5 */
  ease?: 1 | 2 | 3 | 4 | 5;
  /** Effort 1–5 или S/M/L */
  effort: EffortScale;
  /** Приоритет (P0–P2) */
  priority?: Priority;
  /** Длительность в неделях (критично для Canvas) */
  durationWeeks: number;
  /** Неделя старта (0 = начало горизонта). Для позиции на Canvas */
  startWeek: number;
  /** Статус планирования */
  status?: EpicStatus;
  team: TeamStream;
  /** Нагрузка команды в % (0–100) */
  capacityPercent: number;
  criticality: Criticality;
  /** ID других эпиков, от которых зависит этот */
  dependencyIds: string[];
  /** Вклад команд в эпик */
  contributions?: EpicContribution[];
  /** Значения пользовательских полей (id столбца → число/строка/boolean) */
  customFields?: Record<string, number | string | boolean>;
  /** Опциональный цвет (hex или имя). Иначе — по фазе */
  color?: string;
  /** Закрепить на Canvas (нельзя двигать) */
  locked?: boolean;
  /** Ручная фаза (опционально). Если не задана — вычисляется по startWeek */
  phase?: Phase;
}

export interface Milestone {
  id: string;
  phase: Phase;
  title: string;
  successCriteria: string;
}

export interface Metric {
  id: string;
  name: string;
  reason: string;
}

export interface Roadmap {
  params: PlanningParams;
  epics: Epic[];
  milestones: Milestone[];
  risks: string[];
  assumptions: string[];
  metrics: Metric[];
  updatedAt: string;
}

/** Устаревший тип для совместимости с генератором/хранилищем */
export interface RoadmapInput {
  productName: string;
  productType: ProductType;
  timeHorizon: TimeHorizon;
  primaryGoal: string;
  constraints: string;
  existingModules: string[];
  teamCapacityHours?: Partial<Record<CapacityTeamKey, number>>;
}
