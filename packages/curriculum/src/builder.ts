import type {
  CurriculumLevel,
  CurriculumModule,
  DiagramStep,
  DiagramType,
  Difficulty,
  Exercise,
  QuizQuestion,
} from './types.js';

export interface ModuleSeed {
  slug: string;
  title: string;
  subtitle: string;
  diagramType: DiagramType;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS';
  endpoint?: string;
  beginnerAnalogy: string;
  developerNote: string;
  architectNote: string;
  tags: string[];
  customSteps?: DiagramStep[];
}

export function buildStepsForModule(seed: ModuleSeed): DiagramStep[] {
  if (seed.customSteps && seed.customSteps.length > 0) {
    return seed.customSteps;
  }

  const method = seed.method ?? 'GET';
  const endpoint = seed.endpoint ?? '/api/v1/products';

  if (seed.diagramType === 'network-topology') {
    return [
      {
        id: `${seed.slug}-s1`,
        stepNumber: 1,
        actor: 'Application',
        target: 'Transport (TCP/QUIC)',
        label: 'Segment & Encapsulate Payload',
        detail: `${seed.title}: application data is framed into ordered segments with sequence numbers and checksums.`,
        whyItMatters: 'Packet boundaries and sequence numbers allow reliable reassembly over unreliable links.',
        operation: 'SEGMENT_FRAME',
        inputPayload: `{ "topic": "${seed.slug}", "bytes": 4200 }`,
        outputPayload: 'Segments #1, #2, #3 (1400B MTU)',
        stateChanges: ['+ 3 segments queued in send buffer'],
        metrics: { Hops: 6, RTT: '24 ms', Loss: '0%' },
        stateSurface: 'processing',
      },
      {
        id: `${seed.slug}-s2`,
        stepNumber: 2,
        actor: 'Transport (TCP/QUIC)',
        target: 'Network Router',
        label: 'IP Routing & Next-Hop Lookup',
        detail: 'Local gateway inspects destination CIDR prefix and forwards datagrams to the upstream ISP router.',
        whyItMatters: 'Stateless hop-by-hop forwarding lets packets adapt around congested links.',
        operation: 'IP_FORWARD',
        stateChanges: ['+ TTL decremented 64 -> 63'],
        metrics: { Hops: 6, RTT: '24 ms', Loss: '0%' },
        stateSurface: 'supporting',
      },
      {
        id: `${seed.slug}-s3`,
        stepNumber: 3,
        actor: 'Network Router',
        target: 'Backbone Router',
        label: 'BGP Autonomous System Transit',
        detail: 'Autonomous system border routers steer traffic across fiber backbone links with lowest AS-path cost.',
        whyItMatters: 'Peering and anycast routing determine physical latency across continents.',
        operation: 'BGP_TRANSIT',
        stateChanges: ['+ Out-of-order arrival: #1, #3, #2'],
        metrics: { Hops: 6, RTT: '24 ms', Loss: '0%' },
        stateSurface: 'positive',
      },
      {
        id: `${seed.slug}-s4`,
        stepNumber: 4,
        actor: 'Backbone Router',
        target: 'Receiver Transport',
        label: 'Reassembly & Acknowledgment',
        detail: 'Receiver transport buffers #3 until #2 arrives, reassembles in order, and sends ACK.',
        whyItMatters: 'TCP guarantees ordered byte delivery; UDP skips reassembly for lower latency.',
        operation: 'REASSEMBLE_ACK',
        stateChanges: ['+ Reassembled 4,200B stream', '+ ACK sent'],
        metrics: { Hops: 6, RTT: '24 ms', Loss: '0%' },
        stateSurface: 'success',
      },
    ];
  }

  return [
    {
      id: `${seed.slug}-s1`,
      stepNumber: 1,
      actor: 'Client',
      target: 'API Server',
      label: `Construct ${method} ${endpoint}`,
      detail: `Client prepares ${method} ${endpoint} with Accept: application/json and explicit request semantics.`,
      whyItMatters: 'HTTP method declares safety and idempotency semantics upfront.',
      operation: `HTTP_${method}`,
      inputPayload: `${method} ${endpoint} HTTP/1.1\nAccept: application/json`,
      stateChanges: [`+ Request ${method} ${endpoint}`],
      metrics: { 'Sim Total': '4.2 ms' },
      stateSurface: 'processing',
    },
    {
      id: `${seed.slug}-s2`,
      stepNumber: 2,
      actor: 'API Server',
      target: 'API Server',
      label: 'Route Match & Validation',
      detail: `Router matches ${endpoint}, validates headers, auth context, and schema constraints before handler execution.`,
      whyItMatters: 'Early validation rejects malformed inputs with RFC 9457 Problem Details before touching state.',
      operation: 'ROUTE_VALIDATE',
      stateChanges: ['+ Route matched', '+ Schema validated'],
      metrics: { Stage: '2 / 4' },
      stateSurface: 'supporting',
    },
    {
      id: `${seed.slug}-s3`,
      stepNumber: 3,
      actor: 'API Server',
      target: 'API Server',
      label: 'Handler & State Execution',
      detail: `Domain handler executes ${seed.title} logic with deterministic state transitions and observability spans.`,
      whyItMatters: 'Isolating business logic from transport keeps contracts testable and protocol-agnostic.',
      operation: 'HANDLER_EXEC',
      stateChanges: ['+ Domain service invoked', '+ Trace span recorded'],
      metrics: { Stage: '3 / 4' },
      stateSurface: 'database',
    },
    {
      id: `${seed.slug}-s4`,
      stepNumber: 4,
      actor: 'API Server',
      target: 'Client',
      label: 'Deliver Response & Headers',
      detail: `API Server serializes 200 OK JSON with Content-Type, Cache-Control, and X-Request-Id back to the Client.`,
      whyItMatters: 'Self-descriptive headers drive client caching, retries, and observability.',
      operation: 'HTTP_RESPONSE',
      outputPayload: `200 OK\nContent-Type: application/json\n\n{ "status": "healthy", "module": "${seed.slug}" }`,
      stateChanges: ['+ Response arrived at Client'],
      metrics: { 'Sim Total': '4.2 ms' },
      stateSurface: 'success',
    },
  ];
}

export function buildExercisesForModule(seed: ModuleSeed, index: number): Exercise[] {
  const endpoint = seed.endpoint ?? '/api/health';
  const method = seed.method ?? 'GET';

  return [
    {
      id: `${seed.slug}-ex-1`,
      title: `Live Contract Probe: ${seed.title}`,
      prompt: `Send a ${method} request to ${endpoint} against the educational sandbox and verify a 200 OK response.`,
      endpoint,
      method,
      validation: {
        type: 'http-status',
        expectedStatus: 200,
      },
      hint: `Use ${method} ${endpoint} in the live request runner or Playground.`,
    },
    {
      id: `${seed.slug}-ex-2`,
      title: `Protocol & Design Check #${index}`,
      prompt: `Write a small JavaScript snippet that constructs a valid request configuration for "${seed.title}" with an explicit JSON Accept header.`,
      starterCode: `const requestConfig = {\n  method: "${method}",\n  path: "${endpoint}",\n  headers: { "Accept": "application/json" }\n};\nreturn requestConfig;`,
      validation: {
        type: 'code-contains',
        requiredTokens: ['method', 'Accept', 'application/json'],
      },
      hint: 'Ensure method, path, and Accept: application/json are present in your snippet.',
    },
  ];
}

export function buildQuizForModule(seed: ModuleSeed): QuizQuestion[] {
  return [
    {
      id: `${seed.slug}-q1`,
      question: `In "${seed.title}", why do we separate transport/routing validation from core domain execution?`,
      options: [
        'To fail fast with structured RFC 9457 errors before mutating state',
        'To disable HTTP status codes on all responses',
        'To bypass authentication checks in production',
        'To force clients to use XML instead of JSON',
      ],
      correctIndex: 0,
      explanation: 'Validating inputs and auth at the boundary prevents invalid state mutations and yields clear diagnostics.',
    },
    {
      id: `${seed.slug}-q2`,
      question: `Which response header best pairs with ${seed.title} for distributed debugging across hops?`,
      options: ['X-Powered-By', 'X-Request-Id', 'Server-Timing-Disabled', 'Pragma: no-cache-ever'],
      correctIndex: 1,
      explanation: 'X-Request-Id (and W3C traceparent) correlates client requests with backend logs and database spans.',
    },
  ];
}

export function buildModule(
  id: number,
  level: CurriculumLevel,
  seed: ModuleSeed,
  difficultyOverride?: Difficulty,
): CurriculumModule {
  return {
    id,
    slug: seed.slug,
    levelId: level.id,
    levelTitle: `${level.code}: ${level.title}`,
    title: seed.title,
    subtitle: seed.subtitle,
    difficulty: difficultyOverride ?? level.difficulty,
    diagramType: seed.diagramType,
    estimatedMinutes: 12 + (id % 4) * 3,
    perspectives: {
      beginner: seed.beginnerAnalogy,
      developer: seed.developerNote,
      architect: seed.architectNote,
    },
    steps: buildStepsForModule(seed),
    liveRequest: {
      method: seed.method ?? 'GET',
      path: seed.endpoint ?? '/api/health',
      headers: { Accept: 'application/json' },
    },
    exercises: buildExercisesForModule(seed, id),
    quiz: buildQuizForModule(seed),
    tags: seed.tags,
  };
}
