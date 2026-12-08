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

const FAMILY_ACTORS: Partial<Record<DiagramType, [string, string, string]>> = {
  'box-model': ['CSS Rule', 'Box Geometry', 'Rendered Box'],
  'css-cascade': ['Stylesheet', 'Specificity Engine', 'Computed Style'],
  'flex-grid': ['Container', 'Track Solver', 'Aligned Items'],
  'html-dom': ['HTML Stream', 'DOM Parser', 'Document Tree'],
  'accessibility-tree': ['DOM Node', 'A11y Tree', 'Screen Reader'],
  'event-propagation': ['Window Capture', 'Target Button', 'Bubble Ancestor'],
  'js-runtime': ['Call Stack', 'Microtask Queue', 'Event Loop'],
  'react-render': ['State Hook', 'Reconciler', 'DOM Commit'],
  hydration: ['SSR HTML', 'Client Runtime', 'Interactive DOM'],
  'state-flow': ['User Action', 'Store Reducer', 'Subscribed View'],
  'frontend-fetch': ['Browser UI', 'fetch() Boundary', 'API Service'],
  'browser-render': ['HTML/CSS', 'Layout Engine', 'Compositor'],
  'auth-flow': ['Browser', 'AuthN/AuthZ Gate', 'Protected Handler'],
  'database-transaction': ['API Handler', 'BEGIN IMMEDIATE', 'SQLite Storage'],
  'message-queue': ['Producer', 'Message Queue', 'Worker'],
  'cache-behavior': ['Client', 'Cache Layer', 'Origin Database'],
  'graphql-resolver': ['Client Query', 'GraphQL Resolver', 'Data Source'],
  'grpc-streaming': ['Client Stub', 'HTTP/2 Stream', 'gRPC Service'],
  'websocket-connection': ['Browser WS', 'RFC 6455 Socket', 'Server Hub'],
  'api-gateway': ['Client', 'API Gateway', 'Upstream Service'],
  'load-balancing': ['Clients', 'Load Balancer', 'Service Pool'],
  'distributed-tracing': ['Ingress', 'Trace Span', 'Downstream DB'],
  'retry-timeout': ['Caller', 'Retry Policy', 'Target Service'],
  microservices: ['Gateway', 'Order Service', 'Inventory Service'],
  'deployment-pipeline': ['Git Push', 'CI Runner', 'Production Slot'],
  'unit-test': ['Arrange', 'Act', 'Assert'],
  'integration-test': ['Test Client', 'API Boundary', 'Test Database'],
  'contract-test': ['Consumer', 'OpenAPI Schema', 'Provider'],
  'e2e-test': ['Playwright Browser', 'Full-Stack App', 'SQLite Store'],
  'visual-regression': ['Viewport', 'SVG Layout Engine', 'Pixel Diff'],
  'load-test': ['Virtual Users', 'App Server', 'Latency p99'],
  'security-control': ['Untrusted Input', 'Security Boundary', 'Protected Asset'],
  'ci-pipeline': ['Pull Request', 'Test Suite', 'Release Gate'],
};

export function buildStepsForMethod(
  seed: ModuleSeed,
  level: CurriculumLevel,
  method: HttpMethod,
): DiagramStep[] {
  const endpoint = seed.endpoint ?? (level.path === 'frontend' ? '/api/v1/workshops/robotics' : '/api/v1/products');
  const [actorA, actorB, actorC] = FAMILY_ACTORS[seed.diagramType] ?? (
    level.path === 'frontend' ? ['Browser', 'DOM/CSSOM', 'Rendered UI'] : ['Client', 'API Server', 'Database']
  );

  if (level.path === 'frontend') {
    return [
      {
        id: `${seed.code}-s1`,
        stepNumber: 1,
        actor: actorA,
        target: actorB,
        label: `1. ${seed.title}: Starting State`,
        detail: `${actorA} prepares "${seed.visualExperiment}" inside the browser before any server call.`,
        whyItMatters: `Keeping "${seed.title}" local avoids unnecessary server round trips.`,
        operation: 'FE_STAGE_INIT',
        direction: 'local',
        screenPreview: {
          kind: 'html',
          title: 'Robotics workshop · 1 seat left',
          content: `<section><h2>Robotics workshop</h2><p>1 seat left</p><button>Reserve seat</button></section>`,
        },
        stateChanges: [`+ ${actorA} staged for ${seed.code}`],
        metrics: { Mode: 'Guided Model', Family: seed.diagramType },
        stateSurface: 'processing',
      },
      {
        id: `${seed.code}-s2`,
        stepNumber: 2,
        actor: actorB,
        target: actorC,
        label: `2. Experiment: ${seed.visualExperiment}`,
        detail: `${actorB} evaluates ${seed.title} (${seed.visualExperiment}) and passes the updated state to ${actorC}.`,
        whyItMatters: 'Understanding which browser stage owns an update prevents layout thrashing and stale UI.',
        operation: 'FE_COMPUTE',
        direction: 'local',
        screenPreview: {
          kind: 'dom',
          title: seed.visualExperiment,
          content: `Active experiment: ${seed.visualExperiment}`,
        },
        stateChanges: [`+ ${actorB} evaluated: ${seed.visualExperiment}`],
        metrics: { Mode: 'Guided Model', Stage: '2 / 4' },
        stateSurface: 'supporting',
      },
      {
        id: `${seed.code}-s3`,
        stepNumber: 3,
        actor: actorC,
        target: actorA,
        label: `3. Observable Outcome`,
        detail: `${actorC} commits cleanly for "${seed.acceptanceCheck}" without horizontal overflow or lost focus.`,
        whyItMatters: 'Screen readers, keyboard focus, and visual layout all depend on the committed output.',
        operation: 'FE_COMMIT',
        direction: 'response',
        screenPreview: {
          kind: 'dom',
          title: 'Committed UI',
          content: `Committed: ${seed.visualExperiment} -> ${seed.acceptanceCheck}`,
        },
        stateChanges: [`+ ${actorC} committed cleanly`],
        metrics: { Mode: 'Guided Model', Stage: '3 / 4' },
        stateSurface: 'positive',
      },
      {
        id: `${seed.code}-s4`,
        stepNumber: 4,
        actor: actorA,
        target: 'Test Runner',
        label: `4. Independent Exercise & Assert`,
        detail: `Run the exercise below to verify "${seed.acceptanceCheck}" against the rendered UI and boundary fixture.`,
        whyItMatters: 'Assertions must be executed by you—replaying an animation never proves correctness on its own.',
        operation: 'FE_ASSERT',
        direction: 'response',
        screenPreview: {
          kind: 'json',
          title: 'Ready for assertion',
          content: JSON.stringify({ module: seed.code, family: seed.diagramType, status: 'Not run yet' }, null, 2),
        },
        stateChanges: [`+ Ready for learner assertion`],
        metrics: { Mode: 'Fixture', Check: 'Not run' },
        stateSurface: 'success',
      },
    ];
  }

  const expectedStatus = method === 'POST' ? 201 : method === 'DELETE' ? 204 : 200;
  const statusLabel = method === 'POST' ? '201 Created' : method === 'DELETE' ? '204 No Content' : '200 OK';

  return [
    {
      id: `${seed.code}-${method}-s1`,
      stepNumber: 1,
      actor: actorA,
      target: actorB,
      label: `1. Construct ${method} ${endpoint}`,
      detail: `${actorA} prepares ${method} ${endpoint} for "${seed.title}" (${seed.visualExperiment}).`,
      whyItMatters: `Using ${method} on ${endpoint} declares clear contract semantics before crossing the boundary.`,
      operation: `HTTP_${method}`,
      direction: 'request',
      screenPreview: {
        kind: 'json',
        title: `${method} ${endpoint}`,
        content: `${method} ${endpoint} HTTP/1.1\nAccept: application/json`,
      },
      inputPayload: `${method} ${endpoint} HTTP/1.1\nAccept: application/json`,
      stateChanges: [`+ ${actorA} sends ${method} ${endpoint}`],
      metrics: { Method: method, Mode: 'Guided Model' },
      stateSurface: 'processing',
    },
    {
      id: `${seed.code}-${method}-s2`,
      stepNumber: 2,
      actor: actorB,
      target: actorB,
      label: `2. Boundary Gate & Validation (${method})`,
      detail: `${actorB} matches ${method} ${endpoint}, checks identity/permissions, and validates schema constraints.`,
      whyItMatters: 'Boundary validation rejects malformed or unauthorized fixtures before touching storage.',
      operation: 'ROUTE_VALIDATE',
      direction: 'local',
      stateChanges: [`+ ${actorB} matched ${method}`, '+ Identity & schema checked'],
      metrics: { Method: method, Stage: '2 / 4' },
      stateSurface: 'supporting',
    },
    {
      id: `${seed.code}-${method}-s3`,
      stepNumber: 3,
      actor: actorB,
      target: actorC,
      label: `3. Execute: ${seed.visualExperiment}`,
      detail: `${actorB} delegates "${seed.visualExperiment}" to ${actorC} inside a deterministic boundary.`,
      whyItMatters: `Separating domain invariants from ${method} transport keeps state consistent.`,
      operation: 'HANDLER_EXEC',
      direction: 'request',
      stateChanges: [`+ ${actorC} executed: ${seed.visualExperiment}`],
      metrics: { Method: method, Stage: '3 / 4' },
      stateSurface: 'database',
    },
    {
      id: `${seed.code}-${method}-s4`,
      stepNumber: 4,
      actor: actorB,
      target: actorA,
      label: `4. Deliver ${statusLabel}`,
      detail: `${actorB} returns ${statusLabel} with X-Request-Id for "${seed.acceptanceCheck}".`,
      whyItMatters: 'Return path carries status, headers, and updated state back to the originating caller.',
      operation: 'HTTP_RESPONSE',
      direction: 'response',
      screenPreview: {
        kind: 'json',
        title: statusLabel,
        content: method === 'DELETE'
          ? '(204 No Content — empty body)'
          : JSON.stringify({ module: seed.code, method, endpoint, status: expectedStatus }, null, 2),
      },
      outputPayload: method === 'DELETE'
        ? `204 No Content\nX-Request-Id: req-${seed.code.toLowerCase()}`
        : `${statusLabel}\nContent-Type: application/json\n\n{ "module": "${seed.code}", "status": ${expectedStatus} }`,
      stateChanges: [`+ ${statusLabel} returned to ${actorA}`],
      metrics: { Method: method, Status: statusLabel },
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

function rotateOptions(correct: string, distractors: [string, string, string], seedNum: number): {
  choices: string[];
  correctIndex: number;
} {
  const correctIndex = (seedNum * 7 + 1) % 4;
  const choices = [...distractors];
  choices.splice(correctIndex, 0, correct);
  return { choices, correctIndex };
}

export function buildExercisesForModule(
  seed: ModuleSeed,
  level: CurriculumLevel,
  numericOrder: number,
): Exercise[] {
  const method = seed.method ?? 'GET';

  // Prediction exercise: never repeats the exact answer in the question, and varies correctIndex!
  const pred = rotateOptions(
    seed.acceptanceCheck,
    [
      `Skip validation and mutate state silently during ${seed.title}`,
      `Return 200 OK with an empty body when ${seed.title} fails`,
      `Store raw credentials in localStorage to bypass checks`,
    ],
    numericOrder,
  );

  const predictionExercise: Exercise = {
    id: `${seed.code}-ex-1`,
    mode: 'prediction',
    title: `Predict: ${seed.title}`,
    prompt: `In ${seed.code} ("${seed.visualExperiment}"), what observable outcome proves the behavior works?`,
    choices: pred.choices,
    expectedOutcome: seed.acceptanceCheck,
    validation: {
      type: 'exact-choice',
      expectedChoiceIndex: pred.correctIndex,
    },
    hint: `Think about the specific engineering check for ${seed.title} (${seed.visualExperiment}).`,
  };

  // Execution exercise: Frontend uses real editable DOM/CSS/JS/A11y/State fixtures (NEVER /api/health)!
  if (level.path === 'frontend') {
    const isCss = seed.diagramType === 'css-cascade' || seed.diagramType === 'box-model' || seed.diagramType === 'flex-grid';
    const isNetworkFe = seed.diagramType === 'frontend-fetch';
    const isSecurityFe = seed.diagramType === 'security-control' || seed.diagramType === 'auth-flow';

    if (isNetworkFe) {
      return [
        predictionExercise,
        {
          id: `${seed.code}-ex-2`,
          mode: 'execution',
          title: `Execute & Verify: ${seed.title}`,
          prompt: `Run a ${method} request to ${seed.endpoint ?? '/api/v1/products'} and verify the returned status and JSON payload.`,
          endpoint: seed.endpoint ?? '/api/v1/products',
          method,
          expectedOutcome: `HTTP ${method === 'POST' ? 201 : 200} with valid JSON`,
          validation: {
            type: 'http-status',
            expectedStatus: method === 'POST' ? 201 : 200,
          },
          hint: `Ensure the request completes with HTTP ${method === 'POST' ? 201 : 200}.`,
        },
      ];
    }

    const expectedToken = isCss
      ? 'padding'
      : isSecurityFe
        ? 'textContent'
        : seed.code.startsWith('F01')
          ? 'aria-expanded'
          : 'assert';
    const starterCode = isCss
      ? `/* Update rule for ${seed.title} */\n.workshop-card { padding: 12px; }`
      : isSecurityFe
        ? `// Safe text rendering for ${seed.title}\nelement.textContent = untrustedInput;`
        : seed.code.startsWith('F01')
          ? `<!-- Update attribute for ${seed.title} -->\n<button aria-expanded="true">Show details</button>`
          : `// Verify ${seed.title}\nassert(actual === expected);`;

    return [
      predictionExercise,
      {
        id: `${seed.code}-ex-2`,
        mode: 'execution',
        title: `Hands-On Check: ${seed.title}`,
        prompt: `Edit the snippet below so it satisfies "${seed.acceptanceCheck}" (must include \`${expectedToken}\` and pass the fixture check).`,
        starterCode,
        expectedOutcome: `Fixture passes with "${expectedToken}"`,
        validation: {
          type: 'fixture-check',
          requiredTokens: [expectedToken],
        },
        hint: `Make sure your edited solution preserves \`${expectedToken}\` and avoids unsafe innerHTML/secrets.`,
      },
    ];
  }

  // Backend execution exercise: uses the module's actual endpoint & exact expected status (e.g. 201 vs 200 vs 401/403)!
  const endpoint = seed.endpoint ?? '/api/v1/products';
  const expectedStatus =
    endpoint.includes('/admin/audit') || endpoint.includes('/users/me')
      ? 401
      : method === 'POST' && (endpoint.includes('/orders') || endpoint.includes('/workshops/robotics/reserve'))
        ? 201
        : 200;

  return [
    predictionExercise,
    {
      id: `${seed.code}-ex-2`,
      mode: 'execution',
      title: `Execute & Verify: ${seed.title}`,
      prompt: `Run ${method} ${endpoint} and verify the server responds with exact HTTP ${expectedStatus}.`,
      endpoint,
      method,
      expectedOutcome: `Exact HTTP ${expectedStatus}`,
      validation: {
        type: 'http-status',
        expectedStatus,
      },
      hint: `Expected exact HTTP ${expectedStatus} from ${method} ${endpoint}.`,
    },
  ];
}

export function buildQuizForModule(seed: ModuleSeed, numericOrder: number): QuizQuestion[] {
  const rotated = rotateOptions(
    seed.acceptanceCheck,
    [
      'An animation reaching its final step without assertions',
      'Hiding the error state in the UI without server checks',
      'Using raw hex colors instead of semantic tokens',
    ],
    numericOrder + 2,
  );

  return [
    {
      id: `${seed.code}-q1`,
      question: `[${seed.code}] When verifying "${seed.title}" (${seed.visualExperiment}), what proves the implementation works?`,
      options: rotated.choices,
      correctIndex: rotated.correctIndex,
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
      beginner: `In everyday terms, ${seed.title} lets you watch "${seed.visualExperiment}" so you can see: ${seed.acceptanceCheck}.`,
      developer: `Implement ${seed.title} with explicit state transitions and verify "${seed.acceptanceCheck}" against both happy and failure fixtures.`,
      architect: `Evaluate boundaries, failure modes, and performance trade-offs for ${seed.title} under "${seed.acceptanceCheck}".`,
    },
    supportedMethods,
    stepsByMethod,
    steps: stepsByMethod[defaultMethod] ?? [],
    liveRequest: {
      method: defaultMethod,
      path: seed.endpoint ?? (level.path === 'frontend' ? '/api/v1/workshops/robotics' : '/api/v1/products'),
      headers: { Accept: 'application/json' },
    },
    failureFixture: buildFailureFixture(seed),
    exercises: buildExercisesForModule(seed, level, numericOrder),
    quiz: buildQuizForModule(seed, numericOrder),
    tags: [level.path, level.code.toLowerCase(), ...seed.tags],
    legacySlugs: seed.legacySlugs,
  };
}
