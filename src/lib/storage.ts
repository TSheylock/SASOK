const PREFIX = "sasok.v1.";

export type HistoryRecord<TSnapshot, TBlock> = {
  snapshots: TSnapshot[];
  chain: TBlock[];
};

export function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadHistory<TSnapshot, TBlock>(
  fallback: HistoryRecord<TSnapshot, TBlock>,
): HistoryRecord<TSnapshot, TBlock> {
  const stored = loadJson<HistoryRecord<TSnapshot, TBlock> | null>("history", null);
  if (stored?.snapshots && stored?.chain) return stored;
  return {
    snapshots: loadJson("snapshots", fallback.snapshots),
    chain: loadJson("chain", fallback.chain),
  };
}

export function saveHistory<TSnapshot, TBlock>(record: HistoryRecord<TSnapshot, TBlock>): boolean {
  return saveJson("history", record);
}

export function clearSasokStorage(): boolean {
  try {
    const keys = Object.keys(localStorage).filter((key) => key.startsWith(PREFIX));
    for (const key of keys) localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function historyStorageKey(): string {
  return PREFIX + "history";
}
