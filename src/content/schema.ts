import { z } from 'zod';

/** Kennung eines neu formulierten Textes aus dem Freigaberegister. */
const TextId = z.string().regex(/^E-\d{2,3}$/);
/** Zeilennummer der Quelle (1–42). Ob die Zeile Inhalt hat, prüft validateModule. */
const Line = z.number().int().min(1).max(42);
const Person = z.enum(['self', 'other']);

const heading = z.object({ type: z.literal('heading'), line: Line });
const paragraph = z.object({ type: z.literal('paragraph'), line: Line, variant: z.literal('definition').optional() });
/**
 * Abbildungsrahmen. Bis ein Original vorliegt, steht entweder ein Platzhalter (Hinweis E-41) oder eine eigene
 * Nachbildung nach der Bildbeschreibung im Quelltext (G-1, G-2; Freigabe der Umsetzung 2026-11-25) mit
 * Kennzeichnung (E-153). Genau eines von beiden (validateModule).
 */
const reproduction = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('G-1'),
    note: TextId,
    /** Beschriftungspfeile an den beiden Personen: Rolle (Z. 7) */
    roles: z.tuple([TextId, TextId]),
    /** Namen der beiden Personen (Z. 7: „ich“, „Gegenüber“); erst nach Textfreigabe */
    names: z.tuple([TextId, TextId]).optional(),
  }),
  z.object({ kind: z.literal('G-2'), note: TextId }),
]);
const figure = z.object({
  type: z.literal('figure'),
  marker: Line.optional(),
  caption: Line,
  placeholder: TextId.optional(),
  reproduction: reproduction.optional(),
});
const levelTable = z.object({
  type: z.literal('levelTable'),
  caption: TextId,
  columns: z.tuple([TextId, TextId, TextId]),
  rows: z.array(z.object({ header: TextId, cells: z.tuple([TextId, TextId]) })).length(2),
  note: TextId,
  /**
   * G-5 Ebenen-Grafik über der Tabelle (Freigabe 2026-11-25). Personen, Feldtitel und kräftige Ebenen kommen aus
   * der Tabelle selbst; zusätzlich die blass gezeichnete, vorhandene Ebene in Zeile 2 und ihre Erläuterung.
   */
  graphic: z.object({ faint: TextId, faintNote: TextId }).optional(),
});
const exampleList = z.object({ type: z.literal('exampleList'), lines: z.array(Line).min(1) });
const note = z.object({ type: z.literal('note'), kind: z.enum(['remember', 'tip', 'info']), text: TextId });
const contrast = z.object({ type: z.literal('contrast'), lines: z.tuple([Line, Line]) });
const instruction = z.object({ type: z.literal('instruction'), text: TextId });
const perspectiveAnalysis = z.object({
  type: z.literal('perspectiveAnalysis'),
  questions: z.object({ who: TextId, whose: TextId, result: TextId }),
  self: TextId,
  feedback: z.object({ right: TextId, wrong: TextId }),
  reveal: TextId,
  tableCaption: TextId,
  kinds: z.object({ think: TextId, act: TextId }),
  exampleLabel: TextId,
  summary: TextId,
  reset: TextId,
  /** G-6 Perspektiv-Grafik in jeder Auflösung (Freigabe 2026-11-25): Zeitachse und Kennzeichnung */
  graphic: z.object({ before: TextId, after: TextId, note: TextId }).optional(),
  examples: z
    .array(
      z.object({
        line: Line,
        counterpart: TextId,
        who: Person,
        whose: Person,
        kind: z.enum(['think', 'act']),
        anticipated: TextId,
        result: TextId,
      }),
    )
    .min(1),
});
/** ANI-2 Zeitumkehr nach Z. 18 bis Z. 20 (Freigabe 2026-11-25): Endbild, Animation nur auf Knopfdruck. */
const timeReversal = z.object({
  type: z.literal('timeReversal'),
  titles: z.object({ empathy: TextId, pre: TextId }),
  persons: z.object({ thinker: TextId, other: TextId }),
  axis: z.object({ before: TextId, after: TextId }),
  events: z.object({ past: TextId, future: TextId }),
  play: TextId,
  replay: TextId,
  note: TextId,
});
/**
 * G-7 Definitionsgrafik (Freigabe 2026-11-25): die Definition aus Z. 29 in sechs zeichengleichen Teilstücken.
 * Mit je einem Leerzeichen verbunden müssen sie genau dem Text in Zeile fromLine entsprechen (validateModule);
 * die Zeile selbst steht unverändert als Originalzeile darüber.
 */
const definitionGraphic = z.object({
  type: z.literal('definitionGraphic'),
  fromLine: Line,
  parts: z.tuple([TextId, TextId, TextId, TextId, TextId, TextId]),
  note: TextId,
});
/** VID-1: gekennzeichneter Platzhalter für ein geplantes Video (Freigabe 2026-11-25); kein Video, keine Wiedergabe. */
const videoPlaceholder = z.object({ type: z.literal('videoPlaceholder'), text: TextId });
const reflection = z.object({
  type: z.literal('reflection'),
  heading: TextId,
  intro: TextId,
  privacy: TextId,
  prompts: z.array(TextId).min(1),
  actions: z.object({ copy: TextId, export: TextId, clear: TextId }),
  confirm: z.object({ question: TextId, yes: TextId, no: TextId }),
  status: z.object({ copied: TextId, copyFailed: TextId, exported: TextId, cleared: TextId, empty: TextId }),
  file: z.object({ name: TextId, header: TextId, date: TextId, emptyAnswer: TextId }),
});
const termCards = z.object({
  type: z.literal('termCards'),
  prompt: TextId,
  flip: TextId,
  unflip: TextId,
  flipAll: TextId,
  unflipAll: TextId,
  cardLabel: TextId,
  cards: z.array(z.object({ term: TextId, line: Line, lang: z.enum(['en', 'fr']).optional() })).min(1),
});

const innerBlock = z.discriminatedUnion('type', [
  heading, paragraph, figure, levelTable, exampleList, note, contrast, instruction, timeReversal, perspectiveAnalysis, definitionGraphic, videoPlaceholder, reflection, termCards,
]);
const optionalSection = z.object({ type: z.literal('optionalSection'), heading: TextId, blocks: z.array(innerBlock).min(1) });
const block = z.discriminatedUnion('type', [
  heading, paragraph, figure, levelTable, exampleList, note, contrast, instruction, timeReversal, perspectiveAnalysis, definitionGraphic, videoPlaceholder, reflection, termCards, optionalSection,
]);

export const formats = ['text', 'text-figure', 'example-analysis', 'reflection', 'term-cards'] as const;
export const moduleSchema = z.object({
  id: z.string().regex(/^M[1-6]$/),
  anchor: z.string().regex(/^m[1-6]$/),
  format: z.enum(formats),
  title: TextId,
  shortTitle: TextId,
  typeLabel: TextId,
  bridge: TextId,
  blocks: z.array(block).min(1),
});

const closing = z.object({
  heading: TextId,
  summary: TextId,
  toTop: TextId,
});
export const pageSchema = z.object({
  title: TextId,
  description: TextId,
  skipLink: TextId,
  context: TextId,
  heading: TextId,
  subtitle: TextId,
  duration: TextId,
  goalsIntro: TextId,
  goals: z.array(TextId).min(1),
  privacy: TextId,
  navLabel: TextId,
  navCurrent: TextId,
  next: TextId,
  /** Fortschrittsanzeige im Modulkopf „{n} / {gesamt}“, für Screenreader ausgeblendet */
  moduleCount: TextId,
  closing,
  errorText: TextId,
  errorTitle: TextId,
});

export const unitSchema = z.object({
  texts: z.record(TextId, z.string().min(1)),
  page: pageSchema,
  annotations: z.array(z.object({ line: Line, lang: z.enum(['en', 'fr']), phrases: z.array(z.string().min(1)).min(1) })),
  modules: z.array(z.unknown()).length(6),
});

export type Block = z.infer<typeof block>;
export type InnerBlock = z.infer<typeof innerBlock>;
export type Module = z.infer<typeof moduleSchema>;
export type Page = z.infer<typeof pageSchema>;
export type PerspectiveAnalysisBlock = z.infer<typeof perspectiveAnalysis>;
export type ReflectionBlock = z.infer<typeof reflection>;
export type TermCardsBlock = z.infer<typeof termCards>;
export type LevelTableBlock = z.infer<typeof levelTable>;
export type FigureBlock = z.infer<typeof figure>;
export type TimeReversalBlock = z.infer<typeof timeReversal>;
export type DefinitionGraphicBlock = z.infer<typeof definitionGraphic>;

/** Alle Blöcke eines Moduls, auch die im Abschnitt „Optionale Vertiefung“. */
export function flatBlocks(blocks: Block[]): InnerBlock[] {
  return blocks.flatMap((b) => (b.type === 'optionalSection' ? b.blocks : [b]));
}

/** Alle Zeilennummern, die ein Block darstellt – in Darstellungsreihenfolge. */
export function blockLines(b: InnerBlock): number[] {
  switch (b.type) {
    case 'heading':
    case 'paragraph':
      return [b.line];
    case 'figure':
      return b.marker ? [b.marker, b.caption] : [b.caption];
    case 'exampleList':
      return b.lines;
    case 'contrast':
      return [...b.lines];
    case 'perspectiveAnalysis':
      return b.examples.map((e) => e.line);
    case 'termCards':
      return b.cards.map((c) => c.line);
    default:
      return [];
  }
}

/** Alle Text-Kennungen in einem Wert (rekursiv). */
export function textIds(value: unknown): string[] {
  if (typeof value === 'string') return /^E-\d{2,3}$/.test(value) ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(textIds);
  if (value && typeof value === 'object') return Object.values(value).flatMap(textIds);
  return [];
}

const PRIMARY: Record<(typeof formats)[number], InnerBlock['type'] | null> = {
  text: null,
  'text-figure': 'figure',
  'example-analysis': 'perspectiveAnalysis',
  reflection: 'reflection',
  'term-cards': 'termCards',
};
const INTERACTIVE: InnerBlock['type'][] = ['perspectiveAnalysis', 'reflection', 'termCards'];

export type ModuleResult =
  | { ok: true; module: Module; index: number }
  | { ok: false; index: number; anchor: string; issues: string[] };

/**
 * Prüft ein Modul einzeln (Schema, Text-Kennungen, Zeilen, genau eine Primärform).
 * Ein fehlerhaftes Modul beeinträchtigt die anderen nicht: Es wird als Fehlerkarte dargestellt.
 */
export function validateModule(raw: unknown, index: number, texts: Record<string, string>, lines: string[]): ModuleResult {
  const anchor = `m${index + 1}`;
  const parsed = moduleSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, index, anchor, issues: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`) };
  }
  const m = parsed.data;
  const issues: string[] = [];
  for (const id of textIds(m)) if (!(id in texts)) issues.push(`Text ${id} fehlt`);
  const flat = flatBlocks(m.blocks);
  for (const n of flat.flatMap(blockLines)) if (!lines[n - 1]) issues.push(`Zeile ${n} hat keinen Inhalt`);
  const primary = PRIMARY[m.format];
  const interactive = flat.filter((b) => INTERACTIVE.includes(b.type));
  if (primary === null || primary === 'figure') {
    if (interactive.length) issues.push(`Format ${m.format} darf keine interaktive Primärform enthalten`);
    if (primary === 'figure' && !flat.some((b) => b.type === 'figure')) issues.push('Format text-figure braucht eine Abbildung');
  } else if (interactive.length !== 1 || interactive[0].type !== primary) {
    issues.push(`Format ${m.format} braucht genau eine Primärform ${primary}`);
  }
  for (const f of flat) {
    if (f.type === 'figure' && Boolean(f.placeholder) === Boolean(f.reproduction)) {
      issues.push(`Abbildung Z. ${f.caption}: genau eines von Platzhalter und Nachbildung angeben`);
    }
    // G-7: die Teilstücke ergeben, mit Leerzeichen verbunden, zeichengleich den Text der Originalzeile ab der Stelle,
    // an der der erste beginnt (bei Z. 29 der Definitionssatz bis zum Zeilenende)
    if (f.type === 'definitionGraphic') {
      const joined = f.parts.map((id) => texts[id] ?? '').join(' ');
      if (!(lines[f.fromLine - 1] ?? '').endsWith(joined)) issues.push(`G-7: Teilstücke ergeben nicht den Text aus Z. ${f.fromLine}`);
    }
    // G-6 braucht zwei verschiedene Bahnen: ① wer denkt voraus, ② wessen Denken oder Handeln wird angenommen
    if (f.type === 'perspectiveAnalysis' && f.graphic) {
      for (const e of f.examples) if (e.who === e.whose) issues.push(`Beispiel Z. ${e.line}: G-6 braucht verschiedene Personen für Frage 1 und 2`);
    }
  }
  if (m.anchor !== anchor) issues.push(`Anker ${m.anchor} statt ${anchor}`);
  return issues.length ? { ok: false, index, anchor, issues } : { ok: true, module: m, index };
}
