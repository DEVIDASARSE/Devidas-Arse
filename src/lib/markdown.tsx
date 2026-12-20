import type { ReactNode } from "react";
import CodeBlock from "@/components/CodeBlock";

/**
 * Small, safe Markdown → React renderer for chat replies (ChatGPT-style output).
 * Builds React elements only (never raw HTML) and allows https/mailto links only,
 * so model output cannot inject markup or scripts.
 * Supports: headings, paragraphs, bold/italic/code, links, lists, tables, quotes, rules, fenced code.
 */
const INLINE = /(`[^`\n]+`|\*\*[^*\n]+\*\*|__[^_\n]+__|\*[^*\n]+\*|\[[^\]\n]+\]\((?:https:\/\/|mailto:)[^)\s]+\)|https:\/\/[^\s)]+)/g;

function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((t, i) => {
    if (!t) return null;
    if (t.startsWith("`")) return <code key={i}>{t.slice(1, -1)}</code>;
    if (t.startsWith("**") || t.startsWith("__")) return <strong key={i}>{inline(t.slice(2, -2))}</strong>;
    if (t.startsWith("*") && t.length > 2) return <em key={i}>{t.slice(1, -1)}</em>;
    const link = t.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) return <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer">{link[1]}</a>;
    if (t.startsWith("https://")) return <a key={i} href={t} target="_blank" rel="noopener noreferrer">{t.replace(/^https:\/\//, "")}</a>;
    return t;
  });
}

const LIST = /^\s*([-*•]|\d+[.)])\s+/;
const TABLE_ROW = /^\s*\|.*\|\s*$/;
const TABLE_SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;
const BLOCK_START = /^(```|\s*([-*•]|\d+[.)])\s|#{1,6}\s|>\s?|\s*\|.*\|\s*$|\s*(-{3,}|\*{3,})\s*$)/;
const cells = (row: string) => row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());

export function renderMarkdown(src: string): ReactNode[] {
  const out: ReactNode[] = [];
  const lines = src.replace(/\r/g, "").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = line.match(/^\s*```([\w+-]*)/);
    if (fence) {
      const code: string[] = [];
      while (++i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i]);
      out.push(<CodeBlock key={out.length} lang={fence[1]} code={code.join("\n")} />);
    } else if (TABLE_ROW.test(line) && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1])) {
      const head = cells(line), rows: string[][] = [];
      i += 2;
      while (i < lines.length && TABLE_ROW.test(lines[i])) rows.push(cells(lines[i++]));
      i--;
      out.push(
        <div key={out.length} className="md-table" tabIndex={0}>
          <table>
            <thead><tr>{head.map((h, k) => <th key={k}>{inline(h)}</th>)}</tr></thead>
            <tbody>{rows.map((r, k) => <tr key={k}>{head.map((_, c) => <td key={c}>{inline(r[c] ?? "")}</td>)}</tr>)}</tbody>
          </table>
        </div>,
      );
    } else if (LIST.test(line)) {
      const ordered = /^\s*\d+[.)]/.test(line), items: string[] = [];
      while (i < lines.length && (LIST.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
        if (LIST.test(lines[i])) items.push(lines[i].replace(LIST, "")); else items[items.length - 1] += " " + lines[i].trim();
        i++;
      }
      i--;
      const List = ordered ? "ol" : "ul";
      out.push(<List key={out.length}>{items.map((t, k) => <li key={k}>{inline(t)}</li>)}</List>);
    } else if (/^#{1,6}\s/.test(line)) {
      const level = line.match(/^#+/)![0].length;
      const text = inline(line.replace(/^#{1,6}\s/, "").replace(/\s*#+\s*$/, ""));
      out.push(level <= 2 ? <h3 key={out.length} className="md-h">{text}</h3> : <h4 key={out.length} className="md-h4">{text}</h4>);
    } else if (/^>\s?/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) quote.push(lines[i++].replace(/^>\s?/, ""));
      i--;
      out.push(<blockquote key={out.length}>{inline(quote.join(" "))}</blockquote>);
    } else if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      out.push(<hr key={out.length} />);
    } else if (line.trim()) {
      const para = [line];
      while (i + 1 < lines.length && lines[i + 1].trim() && !BLOCK_START.test(lines[i + 1])) para.push(lines[++i]);
      out.push(<p key={out.length}>{inline(para.join(" "))}</p>);
    }
  }
  return out;
}
