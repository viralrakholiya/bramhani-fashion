const HTML_ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
  '&ndash;': '–',
  '&mdash;': '—',
  '&rsquo;': '’',
  '&lsquo;': '‘',
  '&rdquo;': '”',
  '&ldquo;': '“',
};

export function decodeHtmlEntities(input: string): string {
  return input.replace(
    /&(amp|lt|gt|quot|#39|apos|nbsp|ndash|mdash|rsquo|lsquo|rdquo|ldquo);/g,
    (match) => HTML_ENTITIES[match] ?? match
  );
}

export function stripHtml(input: string | null | undefined): string {
  if (!input) return '';
  return decodeHtmlEntities(
    input
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
      .replace(/<[^>]+>/g, '')
  )
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function htmlToLines(input: string | null | undefined): string[] {
  const plain = stripHtml(input);
  if (!plain) return [];
  return plain
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * Parses admin HTML page content (e.g. `<h2>Heading</h2><p>Body</p>`)
 * into structured `{ heading, body }` sections for StaticPageContent.
 */
export function parseHtmlToSections(
  html: string | null | undefined
): { heading: string; body: string[] }[] {
  const raw = (html ?? '').trim();
  if (!raw) return [];

  if (!/<[a-z][\s\S]*>/i.test(raw)) {
    const paragraphs = raw
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    return paragraphs.length ? [{ heading: '', body: paragraphs }] : [];
  }

  const sections: { heading: string; body: string[] }[] = [];
  let current: { heading: string; body: string[] } = { heading: '', body: [] };

  const blockRegex = /<(h[1-6]|p|li|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let match: RegExpExecArray | null;

  while ((match = blockRegex.exec(raw)) !== null) {
    const tag = match[1].toLowerCase();
    const text = stripHtml(match[2]);
    if (!text) continue;

    if (tag.startsWith('h')) {
      if (current.heading || current.body.length > 0) {
        sections.push(current);
      }
      current = { heading: text, body: [] };
    } else {
      current.body.push(text);
    }
  }

  if (current.heading || current.body.length > 0) {
    sections.push(current);
  }

  if (sections.length === 0) {
    const fallbackLines = htmlToLines(raw);
    if (fallbackLines.length > 0) {
      sections.push({ heading: '', body: fallbackLines });
    }
  }

  return sections;
}
