import { marked } from "marked";

marked.setOptions({
  gfm: true,
  breaks: false,
});

export function markdownToHtml(markdown: string) {
  return marked.parse(markdown, { async: false }) as string;
}

export function markdownToParagraphs(markdown: string) {
  return markdown
    .split(/\n\s*\n/)
    .map((block) =>
      block
        .split("\n")
        .map((line) => line.replace(/^#{1,6}\s+/, "").trim())
        .filter((line) => line && !line.startsWith("```"))
        .join(" ")
        .replace(/[*_`]/g, "")
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter(Boolean);
}
