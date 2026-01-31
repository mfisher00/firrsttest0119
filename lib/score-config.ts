import type { ScoreFieldId, ScoreFormulaConfig } from "./types";

export const SCORE_FIELD_LABELS: Record<ScoreFieldId, string> = {
  impact: "Импакт",
  ease: "Лёгкость реализации",
};

export const SCORE_FORMULA_CONFIG: ScoreFormulaConfig = {
  operation: "multiply",
  fields: ["impact", "ease"],
};

export function getScoreFormulaText(
  config: ScoreFormulaConfig = SCORE_FORMULA_CONFIG
): string {
  const labels = config.fields.map((field) => SCORE_FIELD_LABELS[field] ?? field);
  if (config.operation === "multiply") {
    return `Скор = ${labels.join(" × ")}`;
  }
  return "Скор";
}
