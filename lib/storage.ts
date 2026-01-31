const STORAGE_KEY = "roadmap-maker:v1";

export interface StoredData {
  version: number;
  input: unknown;
  roadmap: unknown;
  tableConfig?: unknown;
  canvasPrefs?: unknown;
}

function safeParse<T>(value: string | null, fallback: T): T {
  if (value == null) return fallback;
  try {
    const parsed = JSON.parse(value) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function loadStoredData(): StoredData | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  return safeParse<StoredData | null>(raw, null);
}

export function saveStoredData(data: StoredData): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota exceeded etc.
  }
}
