
export interface RedactionResult {
  text: string;
  redacted: boolean;
  types: string[];
}

const piiPatterns = [
  {
    type: "email",
    pattern: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
    replacement: "[REDACTED_EMAIL]",
  },
  {
    type: "aadhaar",
    pattern: /\b[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}\b/g,
    replacement: "[REDACTED_AADHAAR]",
  },
  {
    type: "pan",
    pattern: /\b[A-Z]{5}\d{4}[A-Z]\b/gi,
    replacement: "[REDACTED_PAN]",
  },
  {
    type: "phone",
    pattern: /(?<!\w)(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?!\w)/g,
    replacement: "[REDACTED_PHONE]",
  },
  {
    type: "credit_card",
    pattern: /\b(?:\d[ -]?){13,19}\b/g,
    replacement: "[REDACTED_CARD]",
  },
  {
    type: "api_key",
    pattern: /\b(?:AIza[0-9A-Za-z_-]{35}|sk-[0-9A-Za-z_-]{20,})\b/g,
    replacement: "[REDACTED_SECRET]",
  },
];

export function redactPII(
  input: string
): RedactionResult {
  let text = input;
  const types: string[] = [];

  for (const rule of piiPatterns) {
    const updated = text.replace(
      rule.pattern,
      rule.replacement
    );

    if (updated !== text) {
      types.push(rule.type);
      text = updated;
    }
  }

  return {
    text,
    redacted: types.length > 0,
    types,
  };
}
