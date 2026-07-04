export const FORMATS = {
  "blog-post": {
    label: "Blog post",
    hint: "Long-form article with headings",
    placeholder: "Why small teams should ship weekly, aimed at early-stage founders",
    instructions:
      "Write a blog post in Markdown. Start with a compelling H1 title, then a short hook paragraph. Use H2 sections, concrete examples and a brief conclusion with one clear takeaway.",
  },
  "product-description": {
    label: "Product copy",
    hint: "Benefits-first product description",
    placeholder: "A walnut desk lamp with warm dimmable light and a USB-C port",
    instructions:
      "Write product copy in Markdown: a punchy headline, a two-sentence benefit-led intro, then 4-6 bullet points that pair each feature with what it means for the customer. End with a one-line call to action.",
  },
  "social-thread": {
    label: "Social thread",
    hint: "Numbered thread for X or LinkedIn",
    placeholder: "Five lessons from building my first full-stack SaaS in six weeks",
    instructions:
      "Write a social media thread. Number each post (1/, 2/, ...). The first post must hook the reader; each later post makes one point under 280 characters. Finish with a post inviting replies.",
  },
  newsletter: {
    label: "Newsletter",
    hint: "Friendly email with a subject line",
    placeholder: "Monthly update: new dark mode, faster search, and what's next",
    instructions:
      "Write an email newsletter in Markdown. Begin with 'Subject:' and a preview line, then a warm greeting, 2-3 short sections with H3 headings, and a sign-off.",
  },
  "seo-meta": {
    label: "SEO meta",
    hint: "Title tags and meta descriptions",
    placeholder: "Landing page for an AI study assistant that makes flashcards from notes",
    instructions:
      "Write 3 alternative SEO title tags (under 60 characters) and 3 meta descriptions (under 155 characters) as Markdown lists, plus 8 target keywords. Show the character count after each title and description.",
  },
  rewrite: {
    label: "Improve text",
    hint: "Tighten and clarify your draft",
    placeholder: "Paste a paragraph you want to make clearer and more persuasive",
    instructions:
      "Rewrite the user's text so it is clearer, tighter and more persuasive while keeping its meaning and any facts. Return the improved version, then a short 'What changed' list.",
  },
} as const;

export const TONES = {
  professional: "confident and professional",
  friendly: "warm, friendly and conversational",
  bold: "bold and punchy, with short sentences",
  playful: "playful and witty, without being silly",
} as const;

export const LENGTHS = {
  short: { label: "Short", words: 150 },
  medium: { label: "Medium", words: 400 },
  long: { label: "Long", words: 800 },
} as const;

export type FormatId = keyof typeof FORMATS;
export type ToneId = keyof typeof TONES;
export type LengthId = keyof typeof LENGTHS;

const ids = <T extends object>(obj: T) => Object.keys(obj) as [keyof T & string, ...(keyof T & string)[]];
export const FORMAT_IDS = ids(FORMATS);
export const TONE_IDS = ids(TONES);
export const LENGTH_IDS = ids(LENGTHS);

export type GenerationRequest = {
  format: FormatId;
  tone: ToneId;
  length: LengthId;
  brief: string;
  /** Optional reference material, e.g. text from an uploaded file. */
  context?: { name: string; text: string } | null;
};

/** Turns the studio's options into model instructions and a prompt. */
export function buildPrompt({ format, tone, length, brief, context }: GenerationRequest) {
  const instructions = [
    "You are Quill, a senior content writer.",
    FORMATS[format].instructions,
    `Tone: ${TONES[tone]}.`,
    format === "seo-meta" ? "" : `Aim for about ${LENGTHS[length].words} words.`,
    "Use only facts from the brief or the reference material; never invent statistics, quotes or customer names.",
    "Return only the content itself, with no preamble or closing remarks.",
  ]
    .filter(Boolean)
    .join(" ");

  const prompt = context
    ? `Brief:\n${brief}\n\nReference material from "${context.name}" (use it as the source of truth):\n"""\n${context.text}\n"""`
    : `Brief:\n${brief}`;

  return { instructions, prompt };
}
