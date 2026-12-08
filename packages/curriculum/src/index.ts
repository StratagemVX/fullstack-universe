export * from './types.js';
export * from './builder.js';
export * from './tracks.js';
export * from './data.js';

import { CURRICULUM_LEVELS, CURRICULUM_MODULES } from './tracks.js';
import {
  ARCHITECTURE_LAYERS,
  CAPSTONE_PROJECTS,
  ENCYCLOPEDIA_ENTRIES,
  GLOSSARY_TERMS,
  INTERVIEW_QUESTIONS,
} from './data.js';
import { DIAGRAM_FAMILIES, type CurriculumModule, type PathKind } from './types.js';

export function getModuleBySlug(slug: string): CurriculumModule | undefined {
  return CURRICULUM_MODULES.find((m) => m.slug === slug || m.legacySlugs?.includes(slug));
}

export function getModulesByPath(path: PathKind): CurriculumModule[] {
  return CURRICULUM_MODULES.filter((m) => m.path === path);
}

export function getModulesByLevel(levelId: number): CurriculumModule[] {
  return CURRICULUM_MODULES.filter((m) => m.levelId === levelId);
}

export function getTracksByPath(path: PathKind) {
  return CURRICULUM_LEVELS.filter((l) => l.path === path);
}

export function getTotalExerciseCount(): number {
  return CURRICULUM_MODULES.reduce((acc, m) => acc + m.exercises.length, 0);
}

export const CURRICULUM_MANIFEST = {
  version: '2.0.0',
  tracks: CURRICULUM_LEVELS.length,
  frontendTracks: CURRICULUM_LEVELS.filter((l) => l.path === 'frontend').length,
  backendTracks: CURRICULUM_LEVELS.filter((l) => l.path === 'backend').length,
  totalModules: CURRICULUM_MODULES.length,
  frontendModules: CURRICULUM_MODULES.filter((m) => m.path === 'frontend').length,
  backendModules: CURRICULUM_MODULES.filter((m) => m.path === 'backend').length,
  totalExercises: getTotalExerciseCount(),
  capstones: CAPSTONE_PROJECTS.length,
  sceneFamilies: DIAGRAM_FAMILIES.length,
  encyclopedia: ENCYCLOPEDIA_ENTRIES.length,
  glossary: GLOSSARY_TERMS.length,
  interviewQuestions: INTERVIEW_QUESTIONS.length,
  architectureLayers: ARCHITECTURE_LAYERS.length,
} as const;

export const CURRICULUM_SUMMARY = CURRICULUM_MANIFEST;
