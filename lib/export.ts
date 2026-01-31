import type { Roadmap, Epic } from "./types";
import { getPhaseFromWeek, getWeeksFromHorizon } from "./utils";

const TEAM_ORDER = ["Frontend", "Backend", "Mobile", "ALL"] as const;
const LANE_H = 44;
const WEEK_W = 28;
const LEFT_W = 100;
const TOP_H = 32;
const PHASE_FILL: Record<string, string> = {
  Now: "#52525b",
  Next: "#3f3f46",
  Later: "#27272a",
};

export function roadmapToMarkdown(roadmap: Roadmap): string {
  const { params, epics, milestones, risks, assumptions, metrics } = roadmap;

  let md = `# ${params.productName}\n\n`;
  md += `**Тип:** ${params.productType} | **Горизонт:** ${params.timeHorizon}\n\n`;
  md += `## Цель\n${params.primaryGoal}\n\n`;
  if (params.constraints) {
    md += `## Ограничения\n${params.constraints}\n\n`;
  }

  md += `## Эпики\n\n`;
  for (const e of epics) {
    md += `- **${e.title}** [${e.team}] (${e.startWeek}–${e.startWeek + e.durationWeeks} нед.)\n`;
    md += `  - Цель: ${e.goal}\n`;
    md += `  - Влияние: ${e.impact}, Усилия: ${e.effort}, Критичность: ${e.criticality}\n\n`;
  }

  md += `## Вехи\n\n`;
  const phases = ["Now", "Next", "Later"] as const;
  for (const phase of phases) {
    const phaseMs = milestones.filter((m) => m.phase === phase);
    if (phaseMs.length > 0) {
      md += `### ${phase}\n\n`;
      for (const m of phaseMs) {
        md += `- **${m.title}**\n`;
        md += `  - Критерии успеха: ${m.successCriteria}\n\n`;
      }
    }
  }

  md += `## Риски\n\n`;
  risks.forEach((r) => {
    md += `- ${r}\n`;
  });

  md += `\n## Допущения\n\n`;
  assumptions.forEach((a) => {
    md += `- ${a}\n`;
  });

  md += `\n## Метрики\n\n`;
  metrics.forEach((m) => {
    md += `- **${m.name}**: ${m.reason}\n`;
  });

  return md;
}

export function roadmapToJson(roadmap: Roadmap): string {
  return JSON.stringify(roadmap, null, 2);
}

export function epicsToCsv(epics: Epic[]): string {
  const header = [
    "id",
    "title",
    "goal",
    "impact",
    "effort",
    "durationWeeks",
    "startWeek",
    "team",
    "capacityPercent",
    "criticality",
    "dependencyIds",
  ].join(",");
  const rows = epics.map((e) =>
    [
      e.id,
      `"${(e.title ?? "").replace(/"/g, '""')}"`,
      `"${(e.goal ?? "").replace(/"/g, '""')}"`,
      e.impact,
      e.effort,
      e.durationWeeks,
      e.startWeek,
      e.team,
      e.capacityPercent,
      e.criticality,
      `"${(e.dependencyIds ?? []).join(";")}"`,
    ].join(",")
  );
  return [header, ...rows].join("\n");
}

/** One-page summary: цель, риски, допущения, метрики */
export function onePageSummary(roadmap: Roadmap): string {
  const { params, risks, assumptions, metrics } = roadmap;
  let s = `# ${params.productName} — сводка\n\n`;
  s += `## Цель\n${params.primaryGoal}\n\n`;
  if (params.constraints) s += `## Ограничения\n${params.constraints}\n\n`;
  s += `## Риски\n`;
  risks.forEach((r) => (s += `- ${r}\n`));
  s += `\n## Допущения\n`;
  assumptions.forEach((a) => (s += `- ${a}\n`));
  s += `\n## Метрики\n`;
  metrics.forEach((m) => (s += `- **${m.name}**: ${m.reason}\n`));
  return s;
}

/** Генерирует SVG визуального roadmap для экспорта */
export function roadmapToSvg(roadmap: Roadmap): string {
  const { params, epics } = roadmap;
  const horizonWeeks = getWeeksFromHorizon(params.timeHorizon);
  const totalWeeks = Math.max(
    horizonWeeks,
    ...epics.map((e) => e.startWeek + e.durationWeeks),
    1
  );
  const width = LEFT_W + totalWeeks * WEEK_W;
  const height = TOP_H + TEAM_ORDER.length * LANE_H;

  const getPhase = (epic: Epic) =>
    epic.phase ?? getPhaseFromWeek(epic.startWeek, params.timeHorizon);

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;
  svg += `<rect width="${width}" height="${height}" fill="#18181b"/>`;

  for (let w = 0; w < totalWeeks; w++) {
    const x = LEFT_W + w * WEEK_W;
    svg += `<line x1="${x}" y1="0" x2="${x}" y2="${height}" stroke="#27272a" stroke-width="1"/>`;
  }
  for (let i = 0; i <= TEAM_ORDER.length; i++) {
    const y = TOP_H + i * LANE_H;
    svg += `<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke="#27272a" stroke-width="1"/>`;
  }

  svg += `<rect x="0" y="0" width="${LEFT_W}" height="${TOP_H}" fill="#27272a"/>`;
  for (let w = 0; w < totalWeeks; w += 4) {
    const x = LEFT_W + w * WEEK_W + 2;
    svg += `<text x="${x}" y="${TOP_H - 8}" font-size="10" fill="#71717a">${w}</text>`;
  }
  TEAM_ORDER.forEach((team, i) => {
    const y = TOP_H + i * LANE_H + LANE_H / 2 + 4;
    svg += `<text x="8" y="${y}" font-size="11" fill="#a1a1aa">${team}</text>`;
  });

  epics.forEach((epic) => {
    const laneIndex = TEAM_ORDER.indexOf(epic.team as (typeof TEAM_ORDER)[number]);
    if (laneIndex < 0) return;
    const phase = getPhase(epic);
    const fill = epic.color ?? PHASE_FILL[phase] ?? "#52525b";
    const x = LEFT_W + epic.startWeek * WEEK_W + 2;
    const barW = Math.max(epic.durationWeeks * WEEK_W - 4, 20);
    const y = TOP_H + laneIndex * LANE_H + 4;
    const barH = LANE_H - 8;
    svg += `<rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="4" fill="${fill}" stroke="#3f3f46"/>`;
    svg += `<text x="${x + 6}" y="${y + barH / 2 + 4}" font-size="10" fill="#fafafa" overflow="hidden">${escapeXml(epic.title.slice(0, 20))}${epic.title.length > 20 ? "…" : ""}</text>`;
  });

  svg += "</svg>";
  return svg;
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
