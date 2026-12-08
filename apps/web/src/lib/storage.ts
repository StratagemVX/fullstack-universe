import type { Difficulty } from '@api-universe/curriculum';

export const LEARNER_STORAGE_KEY = 'fullstack-universe-learner-v2';
export const LEGACY_LEARNER_STORAGE_KEY = 'api-universe-learner-v1';
export const SESSION_SYNC_KEY = 'fullstack-universe-sync-state';

export interface LearnerState {
  schemaVersion: 2;
  visitedModules: string[];
  practicedExercises: string[];
  verifiedExercises: string[];
  completedModules: string[];
  quizScores: Record<string, number>;
  bookmarks: Array<{ slug: string; stepIndex?: number }>;
  notes: Record<string, string>;
  learningMode: Difficulty;
  reducedMotion: boolean;
}

export interface SessionSyncState {
  moduleSlug: string;
  title: string;
  stepIndex: number;
  method: string;
  diagramType: string;
}

export const DEFAULT_LEARNER_STATE: LearnerState = {
  schemaVersion: 2,
  visitedModules: [],
  practicedExercises: [],
  verifiedExercises: [],
  completedModules: [],
  quizScores: {},
  bookmarks: [],
  notes: {},
  learningMode: 'beginner',
  reducedMotion: false,
};

export function loadLearnerState(): LearnerState {
  if (typeof window === 'undefined') return DEFAULT_LEARNER_STATE;
  try {
    const rawV2 = window.localStorage.getItem(LEARNER_STORAGE_KEY);
    if (rawV2) {
      return { ...DEFAULT_LEARNER_STATE, ...JSON.parse(rawV2), schemaVersion: 2 };
    }
    // Migrate legacy v1 self-reported progress into practicedExercises (not verifiedExercises)
    const rawV1 = window.localStorage.getItem(LEGACY_LEARNER_STORAGE_KEY);
    if (rawV1) {
      const legacy = JSON.parse(rawV1) as {
        completedModules?: string[];
        completedExercises?: string[];
        quizScores?: Record<string, number>;
        bookmarks?: string[];
        notes?: Record<string, string>;
        learningMode?: Difficulty;
        reducedMotion?: boolean;
      };
      const migrated: LearnerState = {
        ...DEFAULT_LEARNER_STATE,
        visitedModules: legacy.completedModules ?? [],
        practicedExercises: legacy.completedExercises ?? [],
        verifiedExercises: [],
        completedModules: [],
        quizScores: legacy.quizScores ?? {},
        bookmarks: (legacy.bookmarks ?? []).map((slug) => ({ slug })),
        notes: legacy.notes ?? {},
        learningMode: legacy.learningMode ?? 'beginner',
        reducedMotion: Boolean(legacy.reducedMotion),
      };
      saveLearnerState(migrated);
      return migrated;
    }
    return DEFAULT_LEARNER_STATE;
  } catch {
    return DEFAULT_LEARNER_STATE;
  }
}

export function saveLearnerState(state: LearnerState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LEARNER_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function saveSessionSync(sync: SessionSyncState): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SESSION_SYNC_KEY, JSON.stringify(sync));
  } catch {
    // ignore storage errors
  }
}

export function loadSessionSync(): SessionSyncState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_SYNC_KEY);
    return raw ? (JSON.parse(raw) as SessionSyncState) : null;
  } catch {
    return null;
  }
}
