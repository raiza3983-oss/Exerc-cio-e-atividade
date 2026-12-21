import { CategoryId } from './categories';

export interface CategoryRecord {
  bestMoves: number;
  completions: number;
}

export type ProgressMap = Partial<Record<CategoryId, CategoryRecord>>;

const STORAGE_KEY = 'exercicio_com_atividade_progresso_v1';

export function loadProgress(): ProgressMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (typeof parsed !== 'object' || parsed === null) return {};
    return parsed as ProgressMap;
  } catch {
    return {};
  }
}

export function recordCategoryWin(
  category: CategoryId,
  moves: number
): ProgressMap {
  const current = loadProgress();
  const prev = current[category];
  const updated: ProgressMap = {
    ...current,
    [category]: {
      bestMoves: prev ? Math.min(prev.bestMoves, moves) : moves,
      completions: prev ? prev.completions + 1 : 1,
    },
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors.
  }
  return updated;
}
