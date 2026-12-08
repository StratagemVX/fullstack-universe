export type Difficulty = 'beginner' | 'developer' | 'architect';
export type PathKind = 'frontend' | 'backend';

export type ApiDiagramType =
  | 'network-topology'
  | 'client-server'
  | 'http-lifecycle'
  | 'sequence-diagram'
  | 'auth-flow'
  | 'database-transaction'
  | 'api-gateway'
  | 'load-balancing'
  | 'distributed-tracing'
  | 'message-queue'
  | 'graphql-resolver'
  | 'grpc-streaming'
  | 'websocket-connection'
  | 'cache-behavior'
  | 'retry-timeout'
  | 'microservices'
  | 'deployment-pipeline';

export type FrontendDiagramType =
  | 'html-dom'
  | 'css-cascade'
  | 'box-model'
  | 'flex-grid'
  | 'browser-render'
  | 'event-propagation'
  | 'js-runtime'
  | 'react-render'
  | 'hydration'
  | 'state-flow'
  | 'frontend-fetch'
  | 'accessibility-tree';

export type TestingSecurityDiagramType =
  | 'unit-test'
  | 'integration-test'
  | 'contract-test'
  | 'e2e-test'
  | 'visual-regression'
  | 'load-test'
  | 'security-control'
  | 'ci-pipeline';

export type DiagramType = ApiDiagramType | FrontendDiagramType | TestingSecurityDiagramType;

export const API_DIAGRAM_FAMILIES: readonly ApiDiagramType[] = [
  'network-topology',
  'client-server',
  'http-lifecycle',
  'sequence-diagram',
  'auth-flow',
  'database-transaction',
  'api-gateway',
  'load-balancing',
  'distributed-tracing',
  'message-queue',
  'graphql-resolver',
  'grpc-streaming',
  'websocket-connection',
  'cache-behavior',
  'retry-timeout',
  'microservices',
  'deployment-pipeline',
] as const;

export const FRONTEND_DIAGRAM_FAMILIES: readonly FrontendDiagramType[] = [
  'html-dom',
  'css-cascade',
  'box-model',
  'flex-grid',
  'browser-render',
  'event-propagation',
  'js-runtime',
  'react-render',
  'hydration',
  'state-flow',
  'frontend-fetch',
  'accessibility-tree',
] as const;

export const TESTING_SECURITY_DIAGRAM_FAMILIES: readonly TestingSecurityDiagramType[] = [
  'unit-test',
  'integration-test',
  'contract-test',
  'e2e-test',
  'visual-regression',
  'load-test',
  'security-control',
  'ci-pipeline',
] as const;

export const DIAGRAM_FAMILIES: readonly DiagramType[] = [
  ...API_DIAGRAM_FAMILIES,
  ...FRONTEND_DIAGRAM_FAMILIES,
  ...TESTING_SECURITY_DIAGRAM_FAMILIES,
] as const;

export type IsoActorIcon =
  | 'laptop'
  | 'browser-window'
  | 'dom-tree'
  | 'css-sheet'
  | 'js-runtime'
  | 'dns'
  | 'router'
  | 'server'
  | 'gateway'
  | 'auth'
  | 'database'
  | 'cache'
  | 'queue'
  | 'worker'
  | 'lock'
  | 'test-runner'
  | 'middleware'
  | 'mobile';

export interface TraceEvent {
  schemaVersion: 1;
  traceId: string;
  eventId: string;
  seq: number;
  source: 'simulation' | 'live' | 'fixture';
  tsMs: number;
  actorId: string;
  targetId?: string;
  phase: 'frontend' | 'network' | 'backend' | 'test' | 'security';
  kind: string;
  status: 'pending' | 'ok' | 'error' | 'blocked';
  label: string;
  summary: string;
  payloadRef?: string;
  durationMs?: number;
  stateDelta?: Record<string, unknown>;
}

export interface DiagramStep {
  id?: string;
  stepNumber: number;
  actor: string;
  target: string;
  label: string;
  detail: string;
  whyItMatters?: string;
  operation?: string;
  direction?: 'request' | 'response' | 'local' | 'handshake' | 'blocked';
  screenPreview?: {
    kind: 'html' | 'json' | 'dom' | 'error';
    title: string;
    content: string;
  };
  inputPayload?: string;
  outputPayload?: string;
  stateChanges?: string[];
  metrics?: Record<string, string | number>;
  cameraTarget?: string;
  stateSurface: 'positive' | 'warning' | 'database' | 'supporting' | 'processing' | 'neutral' | 'success';
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS';

export interface ExerciseValidation {
  type: 'exact-choice' | 'http-status' | 'json-field' | 'expression-equals' | 'fixture-check';
  expectedChoiceIndex?: number;
  expectedStatus?: number;
  expectedField?: string;
  expectedValue?: string;
  requiredTokens?: string[];
}

export interface Exercise {
  id: string;
  mode: 'prediction' | 'execution';
  title: string;
  prompt: string;
  choices?: string[];
  starterCode?: string;
  endpoint?: string;
  method?: HttpMethod;
  body?: string;
  expectedOutcome: string;
  validation: ExerciseValidation;
  hint: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface DepthPerspectives {
  beginner: string;
  developer: string;
  architect: string;
}

export interface FailureFixture {
  id: string;
  label: string;
  trigger: string;
  expectedStatus: number | string;
  recovery: string;
}

export interface CurriculumModule {
  id: string; // e.g. F01.01, B01.01
  numericOrder: number;
  slug: string;
  path: PathKind;
  trackCode: string; // F01..F12, B01..B12
  levelId: number;
  levelTitle: string;
  title: string;
  subtitle: string;
  difficulty: Difficulty;
  diagramType: DiagramType;
  visualExperiment: string;
  acceptanceCheck: string;
  estimatedMinutes: number;
  prerequisites: string[];
  perspectives: DepthPerspectives;
  supportedMethods: HttpMethod[];
  stepsByMethod: Partial<Record<HttpMethod, DiagramStep[]>>;
  steps: DiagramStep[];
  liveRequest: {
    method: HttpMethod;
    path: string;
    headers?: Record<string, string>;
    body?: string;
  };
  failureFixture: FailureFixture;
  exercises: Exercise[];
  quiz: QuizQuestion[];
  tags: string[];
  legacySlugs?: string[];
}

export interface CurriculumLevel {
  id: number;
  code: string;
  path: PathKind;
  title: string;
  outcome: string;
  moduleRange: [number, number];
  difficulty: Difficulty;
  coreTopics: string[];
  summary: string;
}

export interface CapstoneProject {
  id: string;
  number: number;
  path: PathKind;
  trackCode: string;
  title: string;
  domain: string;
  difficulty: Difficulty;
  summary: string;
  architecturePattern: string;
  contracts: string[];
  schemas: string[];
  rubric: string[];
}

export interface EncyclopediaEntry {
  slug: string;
  title: string;
  category: string;
  rfcOrStandard?: string;
  summary: string;
  keyTakeaways: string[];
  relatedPath: string;
}

export interface GlossaryTerm {
  term: string;
  category: string;
  definition: string;
  example: string;
  whenItMatters: string;
}

export interface InterviewQuestion {
  id: number;
  path: PathKind;
  stage: 'explain' | 'debug' | 'design';
  level: Difficulty;
  topic: string;
  question: string;
  answer: string;
  followUp: string;
}

export interface ArchitectureLayer {
  id: string;
  layerNumber: number;
  name: string;
  shortLabel: string;
  purpose: string;
  exampleTrace: string;
  failureModes: string[];
  relatedModuleSlug: string;
  nodes: Array<{
    id: string;
    label: string;
    sublabel?: string;
    icon: IsoActorIcon;
    wx: number;
    wy: number;
    wz?: number;
    surface?: DiagramStep['stateSurface'];
    topPill?: string;
    utilizationPct?: number;
  }>;
  edges: Array<{
    from: string;
    to: string;
    caption: string;
    kind: 'request' | 'response' | 'handshake' | 'error';
  }>;
}
