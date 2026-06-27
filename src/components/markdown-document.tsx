import type { ReactNode } from "react";

interface MarkdownDocumentProps {
  readonly content: string;
}

function renderInline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const tokenPattern = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenPattern.exec(text)) !== null) {
    if (match.index > cursor) {
      parts.push(text.slice(cursor, match.index));
    }

    const token = match[0];
    const key = `${match.index}-${token}`;

    if (token.startsWith("`")) {
      parts.push(<code key={key}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith("**")) {
      parts.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    } else {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const isExternal = href.startsWith("http");
        parts.push(
          <a key={key} href={href} target={isExternal ? "_blank" : undefined} rel={isExternal ? "noreferrer" : undefined}>
            {label}
          </a>,
        );
      } else {
        parts.push(token);
      }
    }

    cursor = match.index + token.length;
  }

  if (cursor < text.length) {
    parts.push(text.slice(cursor));
  }

  return parts;
}

function isHeading(line: string): boolean {
  return /^#{1,4}\s/.test(line);
}

function isListItem(line: string): boolean {
  return /^\s*(-|\*)\s+/.test(line) || /^\s*\d+\.\s+/.test(line);
}

function isTableRow(line: string): boolean {
  return line.trim().startsWith("|") && line.trim().endsWith("|");
}

function isHorizontalRule(line: string): boolean {
  return /^-{3,}$/.test(line.trim());
}

function renderTable(lines: readonly string[], key: string): ReactNode {
  const rows = lines
    .filter((line) => !/^\|\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line.trim()))
    .map((line) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim()));

  const [head, ...body] = rows;

  return (
    <div className="markdown-table-wrap" key={key}>
      <table>
        {head ? (
          <thead>
            <tr>
              {head.map((cell, cellIndex) => (
                <th key={`${key}-head-${cellIndex}`}>{renderInline(cell)}</th>
              ))}
            </tr>
          </thead>
        ) : null}
        <tbody>
          {body.map((row, rowIndex) => (
            <tr key={`${key}-row-${rowIndex}`}>
              {row.map((cell, cellIndex) => (
                <td key={`${key}-cell-${rowIndex}-${cellIndex}`}>{renderInline(cell)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function MarkdownDocument({ content }: MarkdownDocumentProps) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index] ?? "";
    const trimmed = line.trim();

    if (!trimmed) {
      index += 1;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const language = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      index += 1;

      while (index < lines.length && !(lines[index] ?? "").trim().startsWith("```")) {
        codeLines.push(lines[index] ?? "");
        index += 1;
      }

      index += 1;
      blocks.push(
        <pre key={`code-${index}`} data-language={language || undefined}>
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    if (isHeading(trimmed)) {
      const level = trimmed.match(/^#+/)?.[0].length ?? 2;
      const text = trimmed.replace(/^#{1,4}\s+/, "");
      const key = `heading-${index}`;

      if (level === 1) {
        blocks.push(<h1 key={key}>{renderInline(text)}</h1>);
      } else if (level === 2) {
        blocks.push(<h2 key={key}>{renderInline(text)}</h2>);
      } else if (level === 3) {
        blocks.push(<h3 key={key}>{renderInline(text)}</h3>);
      } else {
        blocks.push(<h4 key={key}>{renderInline(text)}</h4>);
      }

      index += 1;
      continue;
    }

    if (isHorizontalRule(trimmed)) {
      blocks.push(<hr key={`hr-${index}`} />);
      index += 1;
      continue;
    }

    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (index < lines.length && (lines[index] ?? "").trim().startsWith(">")) {
        quoteLines.push((lines[index] ?? "").trim().replace(/^>\s?/, ""));
        index += 1;
      }
      blocks.push(<blockquote key={`quote-${index}`}>{quoteLines.map((quoteLine) => renderInline(quoteLine))}</blockquote>);
      continue;
    }

    if (isTableRow(trimmed)) {
      const tableLines: string[] = [];
      while (index < lines.length && isTableRow(lines[index] ?? "")) {
        tableLines.push(lines[index] ?? "");
        index += 1;
      }
      blocks.push(renderTable(tableLines, `table-${index}`));
      continue;
    }

    if (isListItem(line)) {
      const items: string[] = [];
      const ordered = /^\s*\d+\.\s+/.test(line);

      while (index < lines.length && isListItem(lines[index] ?? "")) {
        items.push((lines[index] ?? "").replace(/^\s*(-|\*)\s+/, "").replace(/^\s*\d+\.\s+/, ""));
        index += 1;
      }

      const List = ordered ? "ol" : "ul";
      blocks.push(
        <List key={`list-${index}`}>
          {items.map((item, itemIndex) => (
            <li key={`item-${index}-${itemIndex}`}>{renderInline(item)}</li>
          ))}
        </List>,
      );
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      index < lines.length &&
      (lines[index] ?? "").trim() &&
      !isHeading((lines[index] ?? "").trim()) &&
      !(lines[index] ?? "").trim().startsWith("```") &&
      !(lines[index] ?? "").trim().startsWith(">") &&
      !isTableRow(lines[index] ?? "") &&
      !isListItem(lines[index] ?? "") &&
      !isHorizontalRule(lines[index] ?? "")
    ) {
      paragraphLines.push((lines[index] ?? "").trim());
      index += 1;
    }

    blocks.push(<p key={`paragraph-${index}`}>{renderInline(paragraphLines.join(" "))}</p>);
  }

  return <div className="markdown-document">{blocks}</div>;
}
