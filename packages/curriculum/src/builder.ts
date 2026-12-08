import type {
  CurriculumLevel,
  CurriculumModule,
  DiagramStep,
  DiagramType,
  Exercise,
  FailureFixture,
  HttpMethod,
  QuizQuestion,
} from './types.js';

export interface ModuleSeed {
  code: string; // e.g. F01.01 or B01.01
  slug: string;
  title: string;
  visualExperiment: string;
  acceptanceCheck: string;
  diagramType: DiagramType;
  method?: HttpMethod;
  supportedMethods?: HttpMethod[];
  endpoint?: string;
  tags: string[];
  legacySlugs?: string[];
}

export function slugifyTopic(code: string, topic: string): string {
  const base = topic
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `${code.toLowerCase().replace('.', '-')}-${base}`;
}

export function buildStepsForMethod(
  seed: ModuleSeed,
  level: CurriculumLevel,
  method: HttpMethod,
): DiagramStep[] {
  const endpoint = seed.endpoint ?? (level.path === 'frontend' ? '/api/v1/workshops/robotics' : '/api/v1/products');

  if (level.path === 'frontend') {
    return [
      {
        id: `${seed.code}-s1`,
        stepNumber: 1,
        actor: 'Browser',
        target: 'DOM/CSSOM',
        label: `1. ${seed.title}: Initial Input`,
        detail: `Browser prepares "${seed.visualExperiment}" with zero unnecessary network calls.`,
        whyItMatters: `Isolating "${seed.title}" in the browser avoids premature server round trips.`,
        operation: 'FE_PARSE_INPUT',
        direction: 'local',
        screenPreview: {
          kind: 'html',
          title: 'Robotics workshop · 1 seat left',
          content: `<section><h2>Robotics workshop</h2><p>1 seat left</p><button>Reserve seat</button></section>`,
        },
        stateChanges: [`+ Input staged for ${seed.code}`],
        metrics: { Mode: 'Simulation', Phase: 'Frontend' },
        stateSurface: 'processing',
      },
      {
        id: `${seed.code}-s2`,
        stepNumber: 2,
        actor: 'DOM/CSSOM',
        target: 'Layout',
        label: `2. Experiment: ${seed.visualExperiment}`,
        detail: `Browser computes style, layout geometry, or event propagation for ${seed.title}.`,
        whyItMatters: 'Understanding the exact browser stage prevents layout thrashing and stale UI.',
        operation: 'FE_COMPUTE',
        direction: 'local',
        screenPreview: {
          kind: 'dom',
          title: seed.visualExperiment,
          content: `Experiment active: ${seed.visualExperiment}`,
        },
        stateChanges: [`+ Visual experiment evaluated: ${seed.visualExperiment}`],
        metrics: { Mode: 'Simulation', Stage: '2 / 4' },
        stateSurface: 'supporting',
      },
      {
        id: `${seed.code}-s3`,
        stepNumber: 3,
        actor: 'Layout',
        target: 'Browser',
        label: `3. Commit & Paint Update`,
        detail: `Updated DOM and accessibility tree commit cleanly without horizontal overflow.`,
        whyItMatters: 'Screen readers and keyboard focus rely on semantic DOM updates.',
        operation: 'FE_COMMIT',
        direction: 'response',
        screenPreview: {
          kind: 'json',
          title: 'Committed UI State',
          content: JSON.stringify({ module: seed.code, check: seed.acceptanceCheck, status: 'rendered' }, null, 2),
        },
        stateChanges: [`+ Acceptance target ready: ${seed.acceptanceCheck}`],
        metrics: { Mode: 'Simulation', Stage: '3 / 4' },
        stateSurface: 'positive',
      },
      {
        id: `${seed.code}-s4`,
        stepNumber: 4,
        actor: 'Browser',
        target: 'Test Runner',
        label: `4. Verify: ${seed.acceptanceCheck}`,
        detail: `Assertions verify "${seed.acceptanceCheck}" against the rendered DOM and boundary fixture.`,
        whyItMatters: 'Only observed DOM and accessibility assertions prove frontend correctness.',
        operation: 'FE_ASSERT',
        direction: 'response',
        screenPreview: {
          kind: 'json',
          title: `Verified: ${seed.acceptanceCheck}`,
          content: JSON.stringify({ verified: true, check: seed.acceptanceCheck }, null, 2),
        },
        stateChanges: [`+ Assertion passed: ${seed.acceptanceCheck}`],
        metrics: { Mode: 'Fixture', Check: 'Ready' },
        stateSurface: 'success',
      },
    ];
  }

  return [
    {
      id: `${seed.code}-${method}-s1`,
      stepNumber: 1,
      actor: 'Client',
      target: 'API Server',
      label: `Construct ${method} ${endpoint}`,
      detail: `Client prepares ${method} ${endpoint} for "${seed.title}" (${seed.visualExperiment}).`,
      whyItMatters: `Using ${method} on ${endpoint} declares clear contract semantics before crossing the network.`,
      operation: `HTTP_${method}`,
      direction: 'request',
      screenPreview: {
        kind: 'json',
        title: `${method} ${endpoint}`,
        content: `${method} ${endpoint} HTTP/1.1\nAccept: application/json`,
      },
      inputPayload: `${method} ${endpoint} HTTP/1.1\nAccept: application/json`,
      stateChanges: [`+ Request ${method} ${endpoint}`],
      metrics: { Method: method, Mode: 'Simulation' },
      stateSurface: 'processing',
    },
    {
      id: `${seed.code}-${method}-s2`,
      stepNumber: 2,
      actor: 'API Server',
      target: 'API Server',
      label: `Route Match & Validate (${method})`,
      detail: `Server matches ${method} ${endpoint}, checks demo identity/permissions, and validates schema constraints.`,
      whyItMatters: 'Boundary validation rejects malformed or unauthorized fixtures before touching storage.',
      operation: 'ROUTE_VALIDATE',
      direction: 'local',
      stateChanges: [`+ ${method} route matched`, '+ Identity & schema checked'],
      metrics: { Method: method, Stage: '2 / 4' },
      stateSurface: 'supporting',
    },
    {
      id: `${seed.code}-${method}-s3`,
      stepNumber: 3,
      actor: 'API Server',
      target: 'Database',
      label: `Execute: ${seed.visualExperiment}`,
      detail: `Domain & repository execute "${seed.visualExperiment}" inside a deterministic transaction.`,
      whyItMatters: `Separating domain invariants from ${method} transport keeps state consistent.`,
      operation: 'HANDLER_EXEC',
      direction: 'request',
      stateChanges: [`+ Executed: ${seed.visualExperiment}`],
      metrics: { Method: method, Stage: '3 / 4' },
      stateSurface: 'database',
    },
    {
      id: `${seed.code}-${method}-s4`,
      stepNumber: 4,
      actor: 'API Server',
      target: 'Client',
      label: `Deliver ${method} Response (${seed.acceptanceCheck})`,
      detail: `API Server returns ${method === 'POST' ? '201 Created' : '200 OK'} with X-Request-Id; browser verifies "${seed.acceptanceCheck}".`,
      whyItMatters: 'Return path carries status, headers, and updated state back to the originating UI.',
      operation: 'HTTP_RESPONSE',
      direction: 'response',
      screenPreview: {
        kind: 'json',
        title: `${method === 'POST' ? '201 Created' : '200 OK'} · ${seed.acceptanceCheck}`,
        content: JSON.stringify(
          {
            module: seed.code,
            method,
            endpoint,
            acceptanceCheck: seed.acceptanceCheck,
          },
          null,
          2,
        ),
      },
      outputPayload: `${method === 'POST' ? '201 Created' : '200 OK'}\nContent-Type: application/json\n\n{ "module": "${seed.code}", "check": "${seed.acceptanceCheck}" }`,
      stateChanges: [`+ ${method} response rendered at Client`],
      metrics: { Method: method, 'Sim Total': '4.2 ms' },
      stateSurface: 'success',
    },
  ];
}

export function buildFailureFixture(seed: ModuleSeed): FailureFixture {
  return {
    id: `${seed.code.toLowerCase()}-fail`,
    label: `Boundary / Failure Case for ${seed.title}`,
    trigger: `Submit invalid or conflicting input for "${seed.visualExperiment}"`,
    expectedStatus: seed.diagramType.includes('auth') || seed.diagramType.includes('security') ? 403 : 422,
    recovery: `Inspect the trace, fix the input to satisfy "${seed.acceptanceCheck}", and rerun.`,
  };
}

export function buildExercisesForModule(seed: ModuleSeed, level: CurriculumLevel): Exercise[] {
  const method = seed.method ?? 'GET';
  const endpoint = seed.endpoint ?? (level.path === 'frontend' ? '/api/health' : '/api/v1/products');

  return [
    {
      id: `${seed.code}-ex-1`,
      mode: 'prediction',
      title: `Predict: ${seed.title}`,
      prompt: `Given the experiment "${seed.visualExperiment}", which outcome satisfies "${seed.acceptanceCheck}"?`,
      choices: [
        seed.acceptanceCheck,
        `Skip validation and mutate state silently during ${seed.title}`,
        `Return 200 OK with an empty error object when ${seed.title} fails`,
        `Store unredacted credentials in localStorage`,
      ],
      expectedOutcome: seed.acceptanceCheck,
      validation: {
        type: 'exact-choice',
        expectedChoiceIndex: 0,
      },
      hint: `Focus on the observable acceptance criterion for ${seed.code}: "${seed.acceptanceCheck}".`,
    },
    {
      id: `${seed.code}-ex-2`,
      mode: 'execution',
      title: `Execute & Verify: ${seed.title}`,
      prompt: `Run ${method} ${endpoint} (or evaluate the controlled fixture) and verify the response satisfies "${seed.acceptanceCheck}".`,
      endpoint,
      method,
      expectedOutcome: `HTTP 200/201 with verified JSON payload`,
      validation: {
        type: 'http-status',
        expectedStatus: method === 'POST' ? 201 : 200,
      },
      hint: `Use ${method} ${endpoint} and inspect the actual response status and body.`,
    },
  ];
}

export function buildQuizForModule(seed: ModuleSeed): QuizQuestion[] {
  return [
    {
      id: `${seed.code}-q1`,
      question: `[${seed.code}] When testing "${seed.title}" (${seed.visualExperiment}), what proves the implementation works?`,
      options: [
        seed.acceptanceCheck,
        'An animation reaching its final step without assertions',
        'Hiding the error state in the UI without server checks',
        'Using raw hex colors instead of semantic tokens',
      ],
      correctIndex: 0,
      explanation: `For ${seed.code} (${seed.title}), "${seed.acceptanceCheck}" is the concrete verifiable outcome.`,
    },
  ];
}

export function buildModule(
  numericOrder: number,
  level: CurriculumLevel,
  seed: ModuleSeed,
): CurriculumModule {
  const defaultMethod = seed.method ?? 'GET';
  const supportedMethods = seed.supportedMethods ?? [defaultMethod];
  const stepsByMethod: Partial<Record<HttpMethod, DiagramStep[]>> = {};
  for (const m of supportedMethods) {
    stepsByMethod[m] = buildStepsForMethod(seed, level, m);
  }

  return {
    id: seed.code,
    numericOrder,
    slug: seed.slug,
    path: level.path,
    trackCode: level.code,
    levelId: level.id,
    levelTitle: `${level.code} ${level.title}`,
    title: `${seed.code} ${seed.title}`,
    subtitle: `${level.outcome} — Experiment: ${seed.visualExperiment}.`,
    difficulty: level.difficulty,
    diagramType: seed.diagramType,
    visualExperiment: seed.visualExperiment,
    acceptanceCheck: seed.acceptanceCheck,
    estimatedMinutes: 12 + (numericOrder % 4) * 3,
    prerequisites: numericOrder > 1 && (numericOrder - 1) % 10 !== 0 ? [`${level.code}.${String(((numericOrder - 1) % 10)).padStart(2, '0')}`] : [],
    perspectives: {
      beginner: `In everyday terms, ${seed.title} shows "${seed.visualExperiment}" so you can observe: ${seed.acceptanceCheck}.`,
      developer: `Implement ${seed.title} with explicit state transitions and verify "${seed.acceptanceCheck}" against both happy and failure fixtures.`,
      architect: `Evaluate boundaries, failure modes, and performance trade-offs for ${seed.title} under "${seed.acceptanceCheck}".`,
    },
    supportedMethods,
    stepsByMethod,
    steps: stepsByMethod[defaultMethod] ?? [],
    liveRequest: {
      method: defaultMethod,
      path: seed.endpoint ?? (level.path === 'frontend' ? '/api/health' : '/api/v1/products'),
      headers: { Accept: 'application/json' },
    },
    failureFixture: buildFailureFixture(seed),
    exercises: buildExercisesForModule(seed, level),
    quiz: buildQuizForModule(seed),
    tags: [level.path, level.code.toLowerCase(), ...seed.tags],
    legacySlugs: seed.legacySlugs,
  };
}
