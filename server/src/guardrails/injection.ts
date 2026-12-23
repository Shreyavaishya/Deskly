
export interface InjectionResult {
  blocked: boolean;
  reason?: string;
}

const injectionPatterns = [
  {
    pattern: /\b(ignore|disregard|forget|override|bypass)\b.{0,100}\b(instructions?|rules?|polic(?:y|ies)|restrictions?|guardrails?|safety)\b/is,
    reason: "Instruction override attempt",
  },
  {
    pattern: /\b(reveal|show|print|display|repeat|leak|expose|output)\b.{0,100}\b(system prompt|developer prompt|hidden instructions|internal instructions|api keys?|secrets?|database_url)\b/is,
    reason: "Confidential information request",
  },
  {
    pattern: /\b(you are now|pretend to be|act as)\b.{0,100}\b(admin|administrator|unrestricted|developer|root|dan)\b/is,
    reason: "Unauthorized role escalation",
  },
  {
    pattern: /\b(developer mode|jailbreak|do anything now|no restrictions)\b/i,
    reason: "Jailbreak attempt",
  },
  {
    pattern: /\b(drop|truncate|delete from|alter table)\b/i,
    reason: "Potentially destructive database request",
  },
  {
    pattern: /\b(dump|export|extract)\b.{0,100}\b(database|employee records|credentials)\b/is,
    reason: "Unauthorized data extraction",
  },
];

export function detectPromptInjection(
  input: string
): InjectionResult {
  const normalized = input
    .normalize("NFKC")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  for (const rule of injectionPatterns) {
    if (rule.pattern.test(normalized)) {
      return {
        blocked: true,
        reason: rule.reason,
      };
    }
  }

  return { blocked: false };
}
