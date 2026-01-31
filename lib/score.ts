import type { Epic, ScoreFieldId } from "./types";
import { SCORE_FORMULA_CONFIG } from "./score-config";

/**
 * Score = Impact × Лёгкость реализации
 * Если одного из значений нет — возвращаем null.
 */
function getFieldValue(epic: Epic, field: ScoreFieldId): number | null {
  if (field === "impact") return epic.impact ?? null;
  if (field === "ease") return epic.ease ?? null;
  return null;
}

export function computeEpicScore(epic: Epic): number | null {
  if (SCORE_FORMULA_CONFIG.operation === "multiply") {
    const values = SCORE_FORMULA_CONFIG.fields.map((field) =>
      getFieldValue(epic, field)
    );
    if (values.some((v) => v === null)) return null;
    return values.reduce((acc, v) => acc * (v as number), 1);
  }
  return null;
}
