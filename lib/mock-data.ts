import type { PlanningParams, EpicsTableConfig } from "./types";
import { EPIC_TABLE_SYSTEM_COLUMN_IDS } from "./types";

export const DEFAULT_PARAMS: PlanningParams = {
  productName: "Платформа аналитики",
  productType: "B2B",
  timeHorizon: "6 months",
  primaryGoal: "Дать клиентам прозрачность по метрикам",
  constraints: "Без новых сотрудников, требуется security review",
  existingModules: ["Дашборд", "API"],
};

export const DEFAULT_TABLE_CONFIG: EpicsTableConfig = {
  visibleColumnIds: [...EPIC_TABLE_SYSTEM_COLUMN_IDS],
  customColumns: [],
};
