import { createElement, type ReactNode, type Ref } from 'react';
import { annotations, sourceLines, texts } from '../content';

/** Wortlaut eines neuen Textes; Platzhalter wie {n} werden ersetzt. */
export function t(id: string, params?: Record<string, string | number>): string {
  const text = texts[id];
  if (text === undefined) throw new Error(`[Inhalt] Text ${id} fehlt`);
  return params ? text.replace(/\{(\w+)\}/g, (m, k: string) => (k in params ? String(params[k]) : m)) : text;
}

/** Attribute für eine unsichtbare Beschriftung (aria-label) mit Kennung für Prüfung und Prüfansicht. */
export function label(id: string, params?: Record<string, string | number>) {
  return { 'aria-label': t(id, params), 'data-derived-label': id };
}

type Common = {
  as?: string;
  className?: string;
  /** HTML-id des Elements */
  idAttr?: string;
  tabIndex?: number;
  lang?: string;
  elRef?: Ref<HTMLElement>;
  extra?: Record<string, unknown>;
};

/** Neu formulierter Text (E-Kennung). */
export function D({ id, params, as = 'span', className, idAttr, tabIndex, lang, elRef, extra }: Common & { id: string; params?: Record<string, string | number> }) {
  return createElement(
    as,
    { 'data-derived': id, className, id: idAttr, tabIndex, lang, ref: elRef, ...extra },
    t(id, params),
  );
}

/** Zerlegt eine Originalzeile für die Sprachauszeichnung, ohne Zeichen zu verändern. */
export function segments(line: number): { text: string; lang?: string }[] {
  const text = sourceLines[line - 1];
  const rules = annotations.filter((a) => a.line === line);
  if (!rules.length) return [{ text }];
  const phrases = rules
    .flatMap((r) => r.phrases.map((p) => ({ p, lang: r.lang })))
    .sort((a, b) => b.p.length - a.p.length);
  const out: { text: string; lang?: string }[] = [];
  let plain = '';
  let i = 0;
  while (i < text.length) {
    const hit = phrases.find(({ p }) => text.startsWith(p, i));
    if (hit) {
      if (plain) out.push({ text: plain });
      plain = '';
      out.push({ text: hit.p, lang: hit.lang });
      i += hit.p.length;
    } else {
      plain += text[i];
      i += 1;
    }
  }
  if (plain) out.push({ text: plain });
  return out;
}

/** Originalzeile aus der Quelle, vollständig und zeichengleich. */
export function Orig({ line, as = 'p', className, idAttr, tabIndex, elRef, extra }: Common & { line: number }) {
  const parts: ReactNode[] = segments(line).map((s, i) =>
    s.lang ? createElement('span', { key: i, lang: s.lang }, s.text) : s.text,
  );
  return createElement(
    as,
    { 'data-line': line, className: className ? `orig ${className}` : 'orig', id: idAttr, tabIndex, ref: elRef, ...extra },
    ...parts,
  );
}
