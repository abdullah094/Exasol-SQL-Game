const BASE = "/api";

async function request<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${BASE}${url}`, options);
  if (!res.ok) {
    const body = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(body.detail || res.statusText);
  }
  return res.json();
}

// ---------- Connection ----------

export interface ConnectionStatus {
  connected: boolean;
  host: string | null;
  port: number | null;
  schema_name: string | null;
}

export async function connect(data: FormData): Promise<ConnectionStatus> {
  return request<ConnectionStatus>("/connect", {
    method: "POST",
    body: data,
  });
}

export async function disconnect(): Promise<ConnectionStatus> {
  return request<ConnectionStatus>("/disconnect", { method: "DELETE" });
}

export async function getStatus(): Promise<ConnectionStatus> {
  return request<ConnectionStatus>("/status");
}

// ---------- Datasets ----------

export interface DatasetLoadResult {
  schema_statements: number;
  seed_statements: number;
  errors: string[];
}

export interface DatasetStatus {
  loaded: boolean;
  tables: Record<string, boolean>;
}

export async function loadDatasets(): Promise<DatasetLoadResult> {
  return request<DatasetLoadResult>("/datasets/load", { method: "POST" });
}

export async function getDatasetStatus(): Promise<DatasetStatus> {
  return request<DatasetStatus>("/datasets/status");
}

// ---------- Challenges ----------

export interface ChallengeSummary {
  id: string;
  title: string;
  difficulty: string;
  order: number;
  story_teaser: string;
}

export interface ValidationRule {
  type: string;
  columns?: string[];
  column?: string;
  direction?: string;
  row?: number;
  value?: string | number | boolean;
  min?: number;
  max?: number;
  exact?: number;
  count?: number;
  func?: string;
  expected?: number | string;
}

export interface Challenge {
  id: string;
  title: string;
  difficulty: string;
  order: number;
  story: string;
  objective: string;
  hints: string[];
  tables_used: string[];
  allows_ddl: boolean;
  validation: { rules: ValidationRule[] };
  solution: string;
  reward_text: string;
}

export interface RuleResult {
  rule_type: string;
  passed: boolean;
  message: string;
}

export interface SubmitResponse {
  passed: boolean;
  rule_results: RuleResult[];
  reward_text: string | null;
  columns: string[] | null;
  rows: (string | number | null)[][] | null;
  row_count: number | null;
  error: string | null;
}

export async function listChallenges(): Promise<ChallengeSummary[]> {
  return request<ChallengeSummary[]>("/challenges");
}

export async function getChallenge(id: string): Promise<Challenge> {
  return request<Challenge>(`/challenges/${id}`);
}

export async function submitChallenge(
  id: string,
  sql: string
): Promise<SubmitResponse> {
  return request<SubmitResponse>(`/challenges/${id}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sql }),
  });
}

// ---------- Free Query ----------

export interface QueryResponse {
  columns: string[];
  rows: (string | number | null)[][];
  row_count: number;
  truncated: boolean;
  execution_time_ms: number;
  error: string | null;
}

export async function executeQuery(sql: string): Promise<QueryResponse> {
  return request<QueryResponse>("/query", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sql }),
  });
}
