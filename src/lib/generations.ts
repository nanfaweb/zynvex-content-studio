import { FORMATS, type FormatId, type ToneId } from "@/lib/templates";

export const MAX_CONTENT_CHARS = 50_000;
const MAX_TITLE_CHARS = 120;

export type Generation = {
  id: string;
  title: string;
  format: FormatId;
  tone: ToneId;
  brief: string;
  content: string;
  contextFile: string | null;
  createdAt: string;
};

/** Row shape of public.generations. */
export type GenerationRow = {
  id: string;
  title: string;
  format: string;
  tone: string;
  brief: string;
  content: string;
  context_file: string | null;
  created_at: string;
};

export const GENERATION_COLUMNS = "id, title, format, tone, brief, content, context_file, created_at";

export function toGeneration(row: GenerationRow): Generation {
  return {
    id: row.id,
    title: row.title,
    format: (row.format in FORMATS ? row.format : "blog-post") as FormatId,
    tone: row.tone as ToneId,
    brief: row.brief,
    content: row.content,
    contextFile: row.context_file,
    createdAt: row.created_at,
  };
}

function plain(text: string): string {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`~>#]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** A title for the history list: the draft's first heading or subject line, else the brief. */
export function titleFrom(content: string, brief: string): string {
  for (const line of content.split("\n")) {
    const heading = line.match(/^\s{0,3}#{1,3}\s+(.+)$/) ?? line.match(/^\s*\**Subject:\**\s*(.+)$/i);
    if (heading) {
      const title = plain(heading[1]);
      if (title) return clip(title, MAX_TITLE_CHARS);
    }
  }
  const firstBriefLine = brief.split("\n").map(plain).find(Boolean);
  return clip(firstBriefLine || "Untitled draft", MAX_TITLE_CHARS);
}

/** Plain-text preview of a draft, skipping headings and subject lines. */
export function excerpt(content: string, max = 180): string {
  const body = content
    .split("\n")
    .filter((line) => !/^\s{0,3}#{1,6}\s/.test(line) && !/^\s*\**(Subject|Preview)( line)?:/i.test(line))
    .join(" ");
  return clip(plain(body), max);
}
