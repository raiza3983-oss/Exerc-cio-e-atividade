export interface AbcNumberPair {
  index: number;
  letter: string;
  number: number;
  label: string;
}

export type AbcNumberMode = 'order' | 'random';

export interface AbcNumberSave {
  bestTimeOrder: number | null;
  bestTimeRandom: number | null;
  completions: number;
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const ABC_NUMBER_PAIRS: AbcNumberPair[] = LETTERS.map((letter, idx) => ({
  index: idx,
  letter,
  number: idx + 1,
  label: `${letter}-${idx + 1}`,
}));

const STORAGE_KEY = 'exercicio_encontre_abc_numero_v1';

export function shufflePairs(pairs: AbcNumberPair[]): AbcNumberPair[] {
  const copy = [...pairs];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function loadAbcNumberSave(): AbcNumberSave {
  if (typeof window === 'undefined') {
    return { bestTimeOrder: null, bestTimeRandom: null, completions: 0 };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { bestTimeOrder: null, bestTimeRandom: null, completions: 0 };
    }
    const parsed = JSON.parse(raw) as Partial<AbcNumberSave>;
    return {
      bestTimeOrder:
        typeof parsed.bestTimeOrder === 'number' && parsed.bestTimeOrder > 0
          ? parsed.bestTimeOrder
          : null,
      bestTimeRandom:
        typeof parsed.bestTimeRandom === 'number' && parsed.bestTimeRandom > 0
          ? parsed.bestTimeRandom
          : null,
      completions: Number(parsed.completions) || 0,
    };
  } catch {
    return { bestTimeOrder: null, bestTimeRandom: null, completions: 0 };
  }
}

export function saveAbcNumberWin(
  mode: AbcNumberMode,
  seconds: number
): AbcNumberSave {
  const current = loadAbcNumberSave();
  const safeSeconds = Math.max(1, Math.round(seconds));
  const next: AbcNumberSave = {
    ...current,
    completions: current.completions + 1,
    bestTimeOrder:
      mode === 'order'
        ? current.bestTimeOrder === null
          ? safeSeconds
          : Math.min(current.bestTimeOrder, safeSeconds)
        : current.bestTimeOrder,
    bestTimeRandom:
      mode === 'random'
        ? current.bestTimeRandom === null
          ? safeSeconds
          : Math.min(current.bestTimeRandom, safeSeconds)
        : current.bestTimeRandom,
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors.
  }
  return next;
}
