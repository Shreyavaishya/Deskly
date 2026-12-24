import { Annotation } from "@langchain/langgraph";

import type { RetrievedChunk } from "../rag/retriever.js";
import type { AgentResponse } from "./types.js";
import type { AgentRoute } from "./router.js";

export const AgentState = Annotation.Root({
  question: Annotation<string>(),

  route: Annotation<AgentRoute>({
    reducer: (_: AgentRoute, next: AgentRoute) => next,
    default: (): AgentRoute => "rag",
  }),

  documents: Annotation<RetrievedChunk[]>({
    reducer: (
      _: RetrievedChunk[],
      next: RetrievedChunk[]
    ) => next,
    default: (): RetrievedChunk[] => [],
  }),

  response: Annotation<AgentResponse | null>({
    reducer: (
      _: AgentResponse | null,
      next: AgentResponse | null
    ) => next,
    default: (): AgentResponse | null => null,
  }),
});

export type AgentStateType = typeof AgentState.State;