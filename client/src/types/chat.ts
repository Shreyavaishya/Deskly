
export type AgentStatus =
  | "answered"
  | "unanswerable"
  | "out_of_scope"
  | "blocked"
  | "error";

export interface Citation {
  id: number;
  title: string;
  source: string;
  section: string;
  similarity: number;
}

export interface ChatResponse {
  answer: string;
  status: AgentStatus;
  citations: Citation[];
  responseTimeMs: number;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  question: string;
  response: ChatResponse;
}
