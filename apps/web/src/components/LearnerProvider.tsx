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
  markModuleVisited: (slug: string) => void;
  markExercisePracticed: (id: string) => void;
  markExerciseVerified: (id: string, moduleSlug?: string, requiredExerciseIds?: string[]) => void;
  toggleModuleComplete: (slug: string) => void;
  toggleBookmark: (slug: string, stepIndex?: number) => void;
  setNote: (key: string, value: string) => void;
  setLearningMode: (mode: Difficulty) => void;
  setReducedMotion: (reduced: boolean) => void;
  setQuizScore: (slug: string, score: number) => void;
  syncSession: (sync: SessionSyncState) => void;
  resetProgress: () => void;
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

  const markModuleVisited = useCallback(
    (slug: string) => {
      updateState((prev) =>
        prev.visitedModules.includes(slug)
          ? prev
          : { ...prev, visitedModules: [...prev.visitedModules, slug] },
      );
    },
    [updateState],
  );

  const markExercisePracticed = useCallback(
    (id: string) => {
      updateState((prev) =>
        prev.practicedExercises.includes(id)
          ? prev
          : { ...prev, practicedExercises: [...prev.practicedExercises, id] },
      );
    },
    [updateState],
  );

  const markExerciseVerified = useCallback(
    (id: string, moduleSlug?: string, requiredExerciseIds?: string[]) => {
      updateState((prev) => {
        const verifiedExercises = prev.verifiedExercises.includes(id)
          ? prev.verifiedExercises
          : [...prev.verifiedExercises, id];
        const practicedExercises = prev.practicedExercises.includes(id)
          ? prev.practicedExercises
          : [...prev.practicedExercises, id];

        const allRequiredPassed =
          Boolean(moduleSlug) &&
          (!requiredExerciseIds ||
            requiredExerciseIds.length === 0 ||
            requiredExerciseIds.every((reqId) => verifiedExercises.includes(reqId)));

        const completedModules =
          allRequiredPassed && moduleSlug && !prev.completedModules.includes(moduleSlug)
            ? [...prev.completedModules, moduleSlug]
            : prev.completedModules;
        return { ...prev, verifiedExercises, practicedExercises, completedModules };
      });
    },
    [updateState],
  );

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

  const toggleBookmark = useCallback(
    (slug: string, stepIndex?: number) => {
      updateState((prev) => {
        const exists = prev.bookmarks.some((b) => b.slug === slug);
        return {
          ...prev,
          bookmarks: exists
            ? prev.bookmarks.filter((b) => b.slug !== slug)
            : [...prev.bookmarks, { slug, stepIndex }],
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

  const resetProgress = useCallback(() => {
    saveLearnerState(DEFAULT_LEARNER_STATE);
    setState(DEFAULT_LEARNER_STATE);
  }, []);

  return (
    <LearnerContext.Provider
      value={{
        state,
        markModuleVisited,
        markExercisePracticed,
        markExerciseVerified,
        toggleModuleComplete,
        toggleBookmark,
        setNote,
        setLearningMode,
        setReducedMotion,
        setQuizScore,
        syncSession,
        resetProgress,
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
