import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAPSTONE_PROJECTS,
  CURRICULUM_LEVELS,
  CURRICULUM_MODULES,
  DIAGRAM_FAMILIES,
  ENCYCLOPEDIA_ENTRIES,
  getModuleBySlug,
  getTotalExerciseCount,
} from './index.js';

test('curriculum contains 12 levels and at least 120 modules', () => {
  assert.equal(CURRICULUM_LEVELS.length, 12);
  assert.ok(CURRICULUM_MODULES.length >= 120, `Expected >= 120 modules, got ${CURRICULUM_MODULES.length}`);
  const intro = getModuleBySlug('introduction-to-apis');
  assert.ok(intro, 'introduction-to-apis module must exist');
  assert.equal(intro.steps.length, 4);
});

test('curriculum contains at least 240 validated exercises and all 17 diagram families', () => {
  const totalExercises = getTotalExerciseCount();
  assert.ok(totalExercises >= 240, `Expected >= 240 exercises, got ${totalExercises}`);
  assert.equal(DIAGRAM_FAMILIES.length, 17);
});

test('curriculum contains 12 capstones and encyclopedia entries', () => {
  assert.equal(CAPSTONE_PROJECTS.length, 12);
  assert.ok(ENCYCLOPEDIA_ENTRIES.length >= 8);
});
