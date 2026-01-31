import type {
  PlanningParams,
  Roadmap,
  Epic,
  Milestone,
  Metric,
  Phase,
  TeamStream,
  Criticality,
  CapacityTeamKey,
} from "./types";
import { getWeeksFromHorizon } from "./utils";
import { DEFAULT_CAPACITY_UNIT } from "./contributions";

const SEED = 42;

function deterministicId(prefix: string, index: number): string {
  return `${prefix}-${SEED}-${index}`;
}

function hasKeyword(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((k) => lower.includes(k.toLowerCase()));
}

export function generateRoadmap(params: PlanningParams): Roadmap {
  const epics: Epic[] = [];
  const milestones: Milestone[] = [];
  const risks: string[] = [];
  const assumptions: string[] = [];
  const metrics: Metric[] = [];
  // #region agent log
  fetch("http://127.0.0.1:7242/ingest/618e8be8-70da-405b-bfea-587bc2b448cd", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: "debug-session",
      runId: "baseline",
      hypothesisId: "H7",
      location: "lib/generator.ts:31",
      message: "generateRoadmap start",
      data: {
        productType: params.productType,
        timeHorizon: params.timeHorizon,
        modulesCount: params.existingModules.length,
      },
      timestamp: Date.now(),
    }),
  }).catch(() => {});
  // #endregion

  const fullText = [
    params.productName,
    params.primaryGoal,
    params.constraints,
    params.existingModules.join(" "),
  ].join(" ");

  const isB2B = params.productType === "B2B";
  const isB2C = params.productType === "B2C";
  const isInternal = params.productType === "Internal";
  const hasPayments = hasKeyword(fullText, ["payments", "платежи", "оплата"]);
  const hasSSO = hasKeyword(fullText, ["SSO", "auth", "авторизация", "sso"]);

  const horizonWeeks = getWeeksFromHorizon(params.timeHorizon);

  let epicIdx = 0;
  let week = 0;

  const addEpic = (
    title: string,
    goal: string,
    impact: 1 | 2 | 3 | 4 | 5,
    effort: 1 | 2 | 3 | 4 | 5,
    durationWeeks: number,
    phase: Phase,
    team: TeamStream = "ALL",
    capacityPercent: number = 50,
    criticality: Criticality = "Medium",
    dependencyIds: string[] = []
  ) => {
    const startWeek = week;
    week += durationWeeks;
    const contributions =
      team !== "ALL"
        ? [
            {
              team: team as CapacityTeamKey,
              capacity: capacityPercent,
              unit: DEFAULT_CAPACITY_UNIT,
            },
          ]
        : [];
    epics.push({
      id: deterministicId("epic", epicIdx++),
      title,
      goal,
      impact,
      effort,
      durationWeeks,
      startWeek,
      team,
      capacityPercent,
      criticality,
      dependencyIds,
      ...(contributions.length > 0 && { contributions }),
    });
  };

  if (isB2B) {
    addEpic(
      "Панель администратора",
      "Управление настройками и пользователями",
      5,
      4,
      3,
      "Now",
      "Frontend",
      60,
      "High"
    );
    addEpic(
      "Роли и права доступа",
      "Гибкая настройка прав для разных ролей",
      5,
      3,
      2,
      "Now",
      "Backend",
      50,
      "High"
    );
    addEpic(
      "Интеграции",
      "API и интеграция с внешними системами",
      4,
      4,
      4,
      horizonWeeks <= 12 ? "Later" : "Next",
      "Backend",
      40,
      "Medium"
    );
    addEpic(
      "Отчётность и аналитика",
      "Дашборды и экспорт отчётов",
      4,
      3,
      3,
      horizonWeeks <= 12 ? "Later" : "Next",
      "Frontend",
      50,
      "Medium"
    );
    addEpic(
      "Аудит и безопасность",
      "Логирование действий и проверки",
      4,
      2,
      2,
      "Next",
      "Backend",
      30,
      "Medium"
    );
  }

  if (isB2C) {
    addEpic(
      "Онбординг",
      "Быстрое знакомство пользователя с продуктом",
      5,
      2,
      2,
      "Now",
      "Frontend",
      50,
      "High"
    );
    addEpic(
      "Удержание и уведомления",
      "Retention-механики и push-уведомления",
      5,
      3,
      3,
      "Now",
      "Mobile",
      60,
      "High"
    );
    if (hasPayments) {
      addEpic(
        "Платежи",
        "Приём платежей и подписок",
        5,
        4,
        4,
        "Now",
        "Backend",
        80,
        "High"
      );
    }
    addEpic(
      "Производительность",
      "Оптимизация загрузки и отзывчивости",
      4,
      3,
      2,
      "Next",
      "ALL",
      40,
      "Medium"
    );
  }

  if (isInternal) {
    addEpic(
      "Контроль доступа",
      "Управление доступом к внутренним ресурсам",
      5,
      3,
      2,
      "Now",
      "Backend",
      50,
      "High"
    );
    addEpic(
      "Аудит-лог",
      "История действий пользователей",
      4,
      2,
      2,
      "Now",
      "Backend",
      30,
      "High"
    );
    if (hasSSO) {
      addEpic(
        "SSO и авторизация",
        "Единый вход и централизованная аутентификация",
        5,
        4,
        3,
        "Now",
        "Backend",
        70,
        "High"
      );
    }
    addEpic(
      "Внутренняя аналитика",
      "Метрики использования и отчёты",
      3,
      2,
      2,
      horizonWeeks <= 12 ? "Later" : "Next",
      "Frontend",
      40,
      "Low"
    );
  }

  if (horizonWeeks <= 12) {
    addEpic(
      "MVP и инструментация",
      "Базовый функционал и метрики",
      5,
      4,
      3,
      "Now",
      "ALL",
      50,
      "High"
    );
  }

  if (horizonWeeks >= 24) {
    addEpic(
      "Масштабирование",
      "Подготовка к росту нагрузки",
      4,
      4,
      4,
      "Next",
      "Backend",
      60,
      "Medium"
    );
    addEpic(
      "Продвинутые возможности",
      "Дополнительные функции для зрелого продукта",
      3,
      5,
      4,
      "Later",
      "ALL",
      30,
      "Low"
    );
  }

  const phases: Phase[] = ["Now", "Next", "Later"];
  phases.forEach((phase, pi) => {
    milestones.push({
      id: deterministicId("ms", pi * 3 + 0),
      phase,
      title: `Запуск фазы ${phase}`,
      successCriteria: `Все эпики фазы ${phase} завершены`,
    });
    milestones.push({
      id: deterministicId("ms", pi * 3 + 1),
      phase,
      title: `Тестирование ${phase}`,
      successCriteria: "Прохождение тестов и code review",
    });
    milestones.push({
      id: deterministicId("ms", pi * 3 + 2),
      phase,
      title: `Релиз ${phase}`,
      successCriteria: "Деплой в прод и мониторинг",
    });
  });

  risks.push("Зависимость от внешних интеграций");
  risks.push("Изменение приоритетов бизнеса");
  if (horizonWeeks >= 24) {
    risks.push("Риск нехватки ресурсов при масштабировании");
  }

  assumptions.push("Команда сохранит текущий состав");
  assumptions.push("Требования не претерпят существенных изменений");
  if (params.constraints) {
    const truncated =
      params.constraints.length > 50
        ? `${params.constraints.slice(0, 50)}...`
        : params.constraints;
    assumptions.push(`Учтены ограничения: ${truncated}`);
  }

  metrics.push({
    id: deterministicId("metric", 0),
    name: "Активация",
    reason: "Показывает успешность онбординга",
  });
  metrics.push({
    id: deterministicId("metric", 1),
    name: "Retention",
    reason: "Показатель удержания пользователей",
  });
  metrics.push({
    id: deterministicId("metric", 2),
    name: "Время до первой ценности",
    reason: "Ключевой показатель продукта",
  });

  return {
    params,
    epics,
    milestones,
    risks,
    assumptions,
    metrics,
    updatedAt: new Date().toISOString(),
  };
}
