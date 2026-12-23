
import { Annotation } from "@langchain/langgraph";
import type { RetrievedChunk } from "../rag/retriever.js";
import type { AgentResponse } from "./types.js";

export const AgentState = Annotation.Root({
  question: Annotation<string>(),

  documents: Annotation<RetrievedChunk[]>({
    reducer: (_, next) => next,
    default: () => [],
  }),

  response: Annotation<AgentResponse | null>({
    reducer: (_, next) => next,
    default: () => null,
  }),
});

export type AgentStateType = typeof AgentState.State;