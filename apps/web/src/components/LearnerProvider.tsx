'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Difficulty } from '@api-universe/curriculum';
import {
  DEFAULT_LEARNER_STATE,
  loadLearnerState,
  saveLearnerState,
  saveSessionSync,
  type LearnerState,
  type SessionSyncState,
} from '@/lib/storage';

interface LearnerContextValue {
  state: LearnerState;
  toggleModuleComplete: (slug: string) => void;
  markExerciseComplete: (id: string) => void;
  toggleBookmark: (slug: string) => void;
  setNote: (key: string, value: string) => void;
  setLearningMode: (mode: Difficulty) => void;
  setReducedMotion: (reduced: boolean) => void;
  setQuizScore: (slug: string, score: number) => void;
  syncSession: (sync: SessionSyncState) => void;
}

const LearnerContext = createContext<LearnerContextValue | null>(null);

export function LearnerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LearnerState>(DEFAULT_LEARNER_STATE);

  useEffect(() => {
    setState(loadLearnerState());
  }, []);

  const updateState = useCallback((updater: (prev: LearnerState) => LearnerState) => {
    setState((prev) => {
      const next = updater(prev);
      saveLearnerState(next);
      return next;
    });
  }, []);

  const toggleModuleComplete = useCallback(
    (slug: string) => {
      updateState((prev) => {
        const exists = prev.completedModules.includes(slug);
        return {
          ...prev,
          completedModules: exists
            ? prev.completedModules.filter((s) => s !== slug)
            : [...prev.completedModules, slug],
        };
      });
    },
    [updateState],
  );

  const markExerciseComplete = useCallback(
    (id: string) => {
      updateState((prev) =>
        prev.completedExercises.includes(id)
          ? prev
          : { ...prev, completedExercises: [...prev.completedExercises, id] },
      );
    },
    [updateState],
  );

  const toggleBookmark = useCallback(
    (slug: string) => {
      updateState((prev) => {
        const exists = prev.bookmarks.includes(slug);
        return {
          ...prev,
          bookmarks: exists ? prev.bookmarks.filter((s) => s !== slug) : [...prev.bookmarks, slug],
        };
      });
    },
    [updateState],
  );

  const setNote = useCallback(
    (key: string, value: string) => {
      updateState((prev) => ({ ...prev, notes: { ...prev.notes, [key]: value } }));
    },
    [updateState],
  );

  const setLearningMode = useCallback(
    (learningMode: Difficulty) => {
      updateState((prev) => ({ ...prev, learningMode }));
    },
    [updateState],
  );

  const setReducedMotion = useCallback(
    (reducedMotion: boolean) => {
      updateState((prev) => ({ ...prev, reducedMotion }));
    },
    [updateState],
  );

  const setQuizScore = useCallback(
    (slug: string, score: number) => {
      updateState((prev) => ({ ...prev, quizScores: { ...prev.quizScores, [slug]: score } }));
    },
    [updateState],
  );

  const syncSession = useCallback((sync: SessionSyncState) => {
    saveSessionSync(sync);
  }, []);

  return (
    <LearnerContext.Provider
      value={{
        state,
        toggleModuleComplete,
        markExerciseComplete,
        toggleBookmark,
        setNote,
        setLearningMode,
        setReducedMotion,
        setQuizScore,
        syncSession,
      }}
    >
      {children}
    </LearnerContext.Provider>
  );
}

export function useLearner() {
  const ctx = useContext(LearnerContext);
  if (!ctx) {
    throw new Error('useLearner must be used within LearnerProvider');
  }
  return ctx;
}
