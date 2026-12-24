import type {
  TicketInput,
  TicketResponse,
} from "@/types/ticket";
import type { ChatResponse } from "@/types/chat";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000";

export async function askDeskly(
  question: string
): Promise<ChatResponse> {
  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    45000
  );

  try {
    const response = await fetch(`${API_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ question }),
      signal: controller.signal,
      cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok || !result.success || !result.data) {
      throw new Error(
        result.error || "Unable to retrieve an answer."
      );
    }

    return result.data as ChatResponse;
  } catch (error) {
    if (
      error instanceof Error &&
      error.name === "AbortError"
    ) {
      throw new Error(
        "The request took too long. Please try again."
      );
    }

    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to Deskly. Please check your connection."
      );
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export async function createTicket(
  input: TicketInput
): Promise<TicketResponse> {
  const response = await fetch(`${API_URL}/api/tickets`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success || !result.data) {
    throw new Error(
      result.error || "Unable to confirm ticket creation."
    );
  }

  return result.data as TicketResponse;
}
