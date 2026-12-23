
export interface Citation {
  id: number;
  title: string;
  source: string;
  section: string;
  similarity: number;
}

export type AgentStatus =
  | "answered"
  | "unanswerable"
  | "out_of_scope"
  | "blocked"
  | "error";

export interface AgentResponse {
  answer: string;
  status: AgentStatus;
  citations: Citation[];
}

export interface GeneratedAnswer {
  answer: string;
  status: "answered" | "unanswerable" | "out_of_scope";
  citationIds: number[];
}