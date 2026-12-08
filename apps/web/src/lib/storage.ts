import type { Difficulty } from '@api-universe/curriculum';

export const LEARNER_STORAGE_KEY = 'api-universe-learner-v1';
export const SESSION_SYNC_KEY = 'api-universe-sync-state';

export interface LearnerState {
  completedModules: string[];
  completedExercises: string[];
  quizScores: Record<string, number>;
  bookmarks: string[];
  notes: Record<string, string>;
  savedRequests: Array<{ id: string; name: string; method: string; path: string; body?: string }>;
  history: string[];
  envVars: Record<string, string>;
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
  completedModules: [],
  completedExercises: [],
  quizScores: {},
  bookmarks: [],
  notes: {},
  savedRequests: [
    { id: 'req-health', name: 'Health Probe', method: 'GET', path: '/api/health' },
    { id: 'req-products', name: 'List Products', method: 'GET', path: '/api/v1/products' },
  ],
  history: [],
  envVars: { BASE_URL: 'http://localhost:4000' },
  learningMode: 'beginner',
  reducedMotion: false,
};

export function loadLearnerState(): LearnerState {
  if (typeof window === 'undefined') return DEFAULT_LEARNER_STATE;
  try {
    const raw = window.localStorage.getItem(LEARNER_STORAGE_KEY);
    if (!raw) return DEFAULT_LEARNER_STATE;
    return { ...DEFAULT_LEARNER_STATE, ...JSON.parse(raw) };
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
