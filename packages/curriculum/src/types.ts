export type Difficulty = 'beginner' | 'developer' | 'architect';

export type DiagramType =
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

export const DIAGRAM_FAMILIES: readonly DiagramType[] = [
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

export type IsoActorIcon =
  | 'laptop'
  | 'dns'
  | 'router'
  | 'server'
  | 'gateway'
  | 'auth'
  | 'database'
  | 'cache'
  | 'queue'
  | 'middleware'
  | 'mobile';

export interface DiagramStep {
  id?: string;
  stepNumber: number;
  actor: string;
  target: string;
  label: string;
  detail: string;
  whyItMatters?: string;
  operation?: string;
  inputPayload?: string;
  outputPayload?: string;
  stateChanges?: string[];
  metrics?: Record<string, string | number>;
  cameraTarget?: string;
  stateSurface: 'positive' | 'warning' | 'database' | 'supporting' | 'processing' | 'neutral' | 'success';
}

export interface ExerciseValidation {
  type: 'http-status' | 'json-field' | 'code-contains' | 'regex-match' | 'exact-choice';
  expectedStatus?: number;
  expectedField?: string;
  requiredTokens?: string[];
}

export interface Exercise {
  id: string;
  title: string;
  prompt: string;
  starterCode?: string;
  endpoint?: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS';
  choices?: string[];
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

export interface CurriculumModule {
  id: number;
  slug: string;
  levelId: number;
  levelTitle: string;
  title: string;
  subtitle: string;
  difficulty: Difficulty;
  diagramType: DiagramType;
  estimatedMinutes: number;
  perspectives: DepthPerspectives;
  steps: DiagramStep[];
  liveRequest: {
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS';
    path: string;
    headers?: Record<string, string>;
    body?: string;
  };
  exercises: Exercise[];
  quiz: QuizQuestion[];
  tags: string[];
}

export interface CurriculumLevel {
  id: number;
  code: string;
  title: string;
  moduleRange: [number, number];
  difficulty: Difficulty;
  coreTopics: string[];
  summary: string;
}

export interface CapstoneProject {
  id: string;
  number: number;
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
  summary: string;
  rfcOrStandard?: string;
  keyTakeaways: string[];
}

export interface GlossaryTerm {
  term: string;
  category: string;
  definition: string;
  example?: string;
}

export interface InterviewQuestion {
  id: number;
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
