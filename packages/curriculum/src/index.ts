export * from './types.js';
export * from './builder.js';
export * from './levels.js';
export * from './data.js';

import { CURRICULUM_LEVELS, CURRICULUM_MODULES } from './levels.js';
import {
  ARCHITECTURE_LAYERS,
  CAPSTONE_PROJECTS,
  ENCYCLOPEDIA_ENTRIES,
  GLOSSARY_TERMS,
  INTERVIEW_QUESTIONS,
} from './data.js';

export function getModuleBySlug(slug: string) {
  return CURRICULUM_MODULES.find((m) => m.slug === slug);
}

export function getModulesByLevel(levelId: number) {
  return CURRICULUM_MODULES.filter((m) => m.levelId === levelId);
}

export function getTotalExerciseCount() {
  return CURRICULUM_MODULES.reduce((acc, m) => acc + m.exercises.length, 0);
}

export const CURRICULUM_SUMMARY = {
  levels: CURRICULUM_LEVELS.length,
  modules: CURRICULUM_MODULES.length,
  exercises: getTotalExerciseCount(),
  capstones: CAPSTONE_PROJECTS.length,
  encyclopedia: ENCYCLOPEDIA_ENTRIES.length,
  glossary: GLOSSARY_TERMS.length,
  interviewQuestions: INTERVIEW_QUESTIONS.length,
  architectureLayers: ARCHITECTURE_LAYERS.length,
};
