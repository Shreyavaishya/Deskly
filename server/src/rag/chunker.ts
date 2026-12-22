
export interface DocumentChunk {
  content: string;
  chunkIndex: number;
  section: string;
}

export function chunkDocument(
  markdown: string
): DocumentChunk[] {
  const normalized = markdown.replace(/\r\n/g, "\n").trim();

  const title =
    normalized.match(/^# (.+)$/m)?.[1] || "Untitled Policy";

  const sections = normalized.split(/(?=^## )/m);

  const metadata = sections[0]?.trim() || title;

  return sections
    .slice(1)
    .map((section, index) => {
      const heading =
        section.match(/^## (.+)$/m)?.[1] || "General";

      return {
        content: `${metadata}\n\n${section.trim()}`,
        chunkIndex: index,
        section: heading,
      };
    })
    .filter((chunk) => chunk.content.trim().length > 0);
}
