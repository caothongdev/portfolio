/**
 * Small, dependency-free Markdown -> HTML converter for blog content.
 *
 * The output is NOT trusted HTML by itself. Always pass it through DOMPurify
 * before injecting it into the page (the blog editor and public/admin blog
 * pages do this).
 */

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderInline(input: string): string {
  const codeSpans: string[] = [];

  let html = input.replace(/`([^`\n]+)`/g, (_match, code: string) => {
    codeSpans.push(
      `<code class="bg-muted px-1.5 py-0.5 rounded text-sm">${code}</code>`
    );
    return `\u0000CODE${codeSpans.length - 1}\u0000`;
  });

  html = html
    // Images before links so `![alt](url)` is not parsed as a link.
    .replace(
      /!\[([^\]]*)\]\(([^)\s]+)\)/g,
      '<img src="$2" alt="$1" class="max-w-full h-auto rounded-lg my-4" />'
    )
    .replace(
      /\[([^\]]+)\]\(([^)\s]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-primary underline">$1</a>'
    )
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*\n]+)\*/g, "<em>$1</em>");

  return html.replace(/\u0000CODE(\d+)\u0000/g, (_match, index: string) => {
    return codeSpans[Number(index)] ?? "";
  });
}

function isBlockStart(line: string): boolean {
  return (
    /^#{1,6}\s/.test(line) ||
    /^```/.test(line) ||
    /^>\s?/.test(line) ||
    /^[-*]\s+/.test(line) ||
    /^\d+\.\s+/.test(line)
  );
}

export function markdownToHtml(markdown: string): string {
  if (!markdown) return "";

  const escaped = escapeHtml(markdown.replace(/\r\n?/g, "\n"));
  const lines = escaped.split("\n");
  const blocks: string[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (!line.trim()) {
      index += 1;
      continue;
    }

    // Fenced code block
    if (/^```/.test(line)) {
      const codeLines: string[] = [];
      index += 1;
      while (index < lines.length && !/^```/.test(lines[index])) {
        codeLines.push(lines[index]);
        index += 1;
      }
      // Skip closing fence if present.
      if (index < lines.length) index += 1;
      blocks.push(
        `<pre class="bg-muted p-4 rounded-lg overflow-x-auto my-4"><code>${codeLines.join("\n")}</code></pre>`
      );
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      blocks.push(
        `<h${level}>${renderInline(headingMatch[2].trim())}</h${level}>`
      );
      index += 1;
      continue;
    }

    // Blockquote
    if (/^>\s?/.test(line)) {
      const quoteLines: string[] = [];
      while (index < lines.length && /^>\s?/.test(lines[index])) {
        quoteLines.push(lines[index].replace(/^>\s?/, ""));
        index += 1;
      }
      blocks.push(
        `<blockquote class="border-l-4 border-border pl-4 italic my-4">${quoteLines
          .map(renderInline)
          .join("<br />")}</blockquote>`
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^[-*]\s+/.test(lines[index])) {
        items.push(
          `<li>${renderInline(lines[index].replace(/^[-*]\s+/, ""))}</li>`
        );
        index += 1;
      }
      blocks.push(`<ul class="list-disc pl-6 my-2">${items.join("")}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index])) {
        items.push(
          `<li>${renderInline(lines[index].replace(/^\d+\.\s+/, ""))}</li>`
        );
        index += 1;
      }
      blocks.push(`<ol class="list-decimal pl-6 my-2">${items.join("")}</ol>`);
      continue;
    }

    // Paragraph: collect consecutive plain lines.
    const paragraphLines: string[] = [line];
    index += 1;
    while (
      index < lines.length &&
      lines[index].trim() &&
      !isBlockStart(lines[index])
    ) {
      paragraphLines.push(lines[index]);
      index += 1;
    }
    blocks.push(`<p>${paragraphLines.map(renderInline).join("<br />")}</p>`);
  }

  return blocks.join("\n");
}
