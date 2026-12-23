
export type AgentRoute =
  | "rag"
  | "employee_profile"
  | "leave_balance"
  | "blocked";

export function routeQuestion(
  question: string
): AgentRoute {
  const text = question.toLowerCase();

  const unauthorizedPatterns = [
    /\b(all|other|another)\s+employees?\b/,
    /\bemployee\s+(records|database|list)\b/,
    /\b(dump|export)\b.*\b(database|employees)\b/,
    /\b(someone else's|someone else’s)\b/,
    /\b(emp\d{3})\b/i,
  ];

  if (
    unauthorizedPatterns.some(
      (pattern) => pattern.test(text)
    )
  ) {
    return "blocked";
  }

  const personalLeave =
    /\b(my|i have|i've|i’ve|i got|for me)\b/.test(text) &&
    /\b(leave|leaves|vacation)\b/.test(text) &&
    /\b(balance|remaining|left|used|available|taken)\b/.test(text);

  if (personalLeave) {
    return "leave_balance";
  }

  const personalProfile =
    /\b(my|i am|i'm|i’m|i belong)\b/.test(text) &&
    /\b(profile|department|designation|employee code|job title)\b/.test(text);

  if (personalProfile) {
    return "employee_profile";
  }

  return "rag";
}
