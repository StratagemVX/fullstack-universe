import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAPSTONE_PROJECTS,
  CURRICULUM_LEVELS,
  CURRICULUM_MANIFEST,
  CURRICULUM_MODULES,
  DIAGRAM_FAMILIES,
  ENCYCLOPEDIA_ENTRIES,
  getModuleBySlug,
  getTotalExerciseCount,
} from './index.js';

test('1. manifest contains 24 tracks (12 frontend + 12 backend) and 240 unique modules', () => {
  assert.equal(CURRICULUM_LEVELS.length, 24);
  assert.equal(CURRICULUM_MANIFEST.frontendModules, 120);
  assert.equal(CURRICULUM_MANIFEST.backendModules, 120);
  assert.equal(CURRICULUM_MODULES.length, 240);

  const ids = new Set(CURRICULUM_MODULES.map((m) => m.id));
  const slugs = new Set(CURRICULUM_MODULES.map((m) => m.slug));
  assert.equal(ids.size, 240, 'All 240 module IDs must be unique');
  assert.equal(slugs.size, 240, 'All 240 module slugs must be unique');

  // Legacy slug resolution preserved
  const legacyIntro = getModuleBySlug('introduction-to-apis');
  assert.ok(legacyIntro, 'Legacy introduction-to-apis slug must resolve');
  assert.equal(legacyIntro.id, 'B01.01');
});

test('2. manifest contains 480+ graded exercises, non-health frontend tasks, rotated answers, and 37 scene families', () => {
  const totalExercises = getTotalExerciseCount();
  assert.ok(totalExercises >= 480, `Expected >= 480 exercises, got ${totalExercises}`);

  const seenIndices = new Set<number>();
  for (const mod of CURRICULUM_MODULES) {
    assert.ok(mod.exercises.length >= 2, `Module ${mod.id} must have >= 2 exercises`);
    assert.ok(mod.quiz.length >= 1, `Module ${mod.id} must have >= 1 topic-specific quiz`);
    assert.ok(mod.stepsByMethod[mod.liveRequest.method]?.length, `Module ${mod.id} missing steps for default method`);
    const pred = mod.exercises[0];
    const exec = mod.exercises[1];
    assert.equal(pred.mode, 'prediction');
    assert.equal(exec.mode, 'execution');
    if (typeof pred.validation.expectedChoiceIndex === 'number') {
      seenIndices.add(pred.validation.expectedChoiceIndex);
    }
    if (mod.path === 'frontend') {
      assert.notEqual(exec.endpoint, '/api/health', `Frontend module ${mod.id} must not use /api/health`);
    }
  }
  assert.ok(seenIndices.size >= 3, 'Prediction correctIndex must vary across modules');
  assert.equal(DIAGRAM_FAMILIES.length, 37);

  // Every one of the 37 diagram families must be mapped to at least one module
  const coveredFamilies = new Set(CURRICULUM_MODULES.map((m) => m.diagramType));
  for (const family of DIAGRAM_FAMILIES) {
    assert.ok(coveredFamilies.has(family), `Diagram family "${family}" must be mapped to at least one module`);
  }
});

test('3. manifest contains 24 track capstones and encyclopedia entries', () => {
  assert.equal(CAPSTONE_PROJECTS.length, 24);
  assert.ok(ENCYCLOPEDIA_ENTRIES.length >= 6);
});
