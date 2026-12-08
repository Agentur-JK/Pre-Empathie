import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { PerspectiveAnalysisBlock } from '../content/schema';
import { D, Orig } from '../lib/text';
import { Icon } from '../components/Icon';
import { PerspectiveGraphic } from './PerspectiveGraphic';

type Person = 'self' | 'other';
type Answer = { who?: Person; whose?: Person; revealed: boolean };
type Example = PerspectiveAnalysisBlock['examples'][number];

const empty = (n: number): Answer[] => Array.from({ length: n }, () => ({ revealed: false }));

/**
 * Waagerechter Scrollbereich um eine Auflösungstabelle (A-04, Variante A1, Entscheidung 2026-11-24).
 * Nur wenn die Tabelle tatsächlich breiter ist als der Platz, wird der Bereich zur benannten Region und ist
 * per Tab erreichbar (dann mit den Pfeiltasten verschiebbar). Der Name kommt aus Beispielüberschrift und
 * Tabellentitel (aria-labelledby); dafür gibt es keinen neuen Text. Tabelle, Zeilen und Zellen bleiben unverändert.
 */
function ScrollArea({ labelledBy, children }: { labelledBy: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setScrollable(el.scrollWidth > el.clientWidth);
    check();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(check);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className="table-scroll resolution-scroll"
      {...(scrollable ? { role: 'region', 'aria-labelledby': labelledBy, tabIndex: 0 } : {})}
    >
      {children}
    </div>
  );
}

/**
 * M4: Je Beispiel drei Perspektivfragen (P-1): Wer denkt voraus? Wessen zukünftiges Denken oder Handeln wird
 * angenommen? Welche Handlung oder Erwartung ergibt sich daraus? Der Originaltext bleibt immer vollständig sichtbar.
 * Keine Punkte, keine Speicherung.
 */
export function PerspectiveAnalysis({ block }: { block: PerspectiveAnalysisBlock }) {
  const [answers, setAnswers] = useState<Answer[]>(() => empty(block.examples.length));
  const tableRefs = useRef<(HTMLTableElement | null)[]>([]);
  const firstHeading = useRef<HTMLElement>(null);
  const total = block.examples.length;
  const allRevealed = answers.every((a) => a.revealed);
  const touched = answers.some((a) => a.who || a.whose || a.revealed);

  const choose = (i: number, q: 'who' | 'whose', p: Person) =>
    setAnswers((prev) =>
      prev.map((a, j) => {
        if (j !== i) return a;
        const next = { ...a, [q]: p };
        return { ...next, revealed: a.revealed || Boolean(next.who && next.whose) };
      }),
    );

  const reveal = (i: number) => {
    setAnswers((prev) => prev.map((a, j) => (j === i ? { ...a, revealed: true } : a)));
    window.requestAnimationFrame(() => tableRefs.current[i]?.focus());
  };

  const reset = () => {
    setAnswers(empty(total));
    window.requestAnimationFrame(() => firstHeading.current?.focus());
  };

  const personLabel = (e: Example, p: Person) => (p === 'self' ? block.self : e.counterpart);

  return (
    <div className="perspective">
      <ol className="perspective-examples">
        {block.examples.map((e, i) => {
          const n = i + 1;
          const a = answers[i];
          const headingId = `beispiel-${n}`;
          const question = (q: 'who' | 'whose', textId: string, num: number) => {
            const chosen = a[q];
            const correct = chosen !== undefined && chosen === e[q];
            return (
              <div className="question" role="group" aria-labelledby={`${headingId} ${headingId}-f${num}`}>
                <p className="question-text" id={`${headingId}-f${num}`}>
                  <span className="question-number" aria-hidden="true">
                    {num}
                  </span>
                  <D id={textId} />
                </p>
                <div className="choices">
                  {(['self', 'other'] as Person[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      className="choice"
                      aria-pressed={chosen === p}
                      onClick={() => choose(i, q, p)}
                    >
                      {chosen === p && <Icon name={correct ? 'check' : 'alert'} />}
                      <D id={personLabel(e, p)} />
                    </button>
                  ))}
                </div>
                <p className={`feedback ${chosen ? (correct ? 'is-right' : 'is-wrong') : ''}`} role="status">
                  {chosen && <D id={correct ? block.feedback.right : block.feedback.wrong} />}
                </p>
              </div>
            );
          };
          return (
            <li key={e.line} className="perspective-example" aria-labelledby={headingId}>
              <D
                as="h4"
                id={block.exampleLabel}
                params={{ n }}
                idAttr={headingId}
                tabIndex={-1}
                elRef={i === 0 ? firstHeading : undefined}
                className="example-heading"
              />
              <Orig line={e.line} className="example-text" />
              {question('who', block.questions.who, 1)}
              {question('whose', block.questions.whose, 2)}
              <div className="question question-result">
                <p className="question-text" id={`${headingId}-f3`}>
                  <span className="question-number" aria-hidden="true">
                    3
                  </span>
                  <D id={block.questions.result} />
                </p>
                {!a.revealed && (
                  <button type="button" className="reveal" onClick={() => reveal(i)} aria-describedby={`${headingId}-f3`}>
                    <D id={block.reveal} />
                  </button>
                )}
              </div>
              {a.revealed && block.graphic && <PerspectiveGraphic block={block} example={e} graphic={block.graphic} />}
              {a.revealed && (
                <ScrollArea labelledBy={`${headingId} ${headingId}-tabelle`}>
                  <table
                    className="resolution"
                    tabIndex={-1}
                    ref={(el) => {
                      tableRefs.current[i] = el;
                    }}
                  >
                    <D as="caption" id={block.tableCaption} idAttr={`${headingId}-tabelle`} />
                    <tbody>
                      <tr>
                        <D as="th" id={block.questions.who} extra={{ scope: 'row' }} />
                        <td>
                          <D id={personLabel(e, e.who)} className="person" />
                        </td>
                      </tr>
                      <tr>
                        <D as="th" id={block.questions.whose} extra={{ scope: 'row' }} />
                        <td>
                          <D id={personLabel(e, e.whose)} className="person" />{' '}
                          <D id={e.kind === 'think' ? block.kinds.think : block.kinds.act} className="kind-tag" />
                          <D as="p" id={e.anticipated} className="anticipated" />
                        </td>
                      </tr>
                      <tr>
                        <D as="th" id={block.questions.result} extra={{ scope: 'row' }} />
                        <td>
                          <D id={e.result} />
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </ScrollArea>
              )}
            </li>
          );
        })}
      </ol>
      <p className="perspective-summary" role="status">
        {allRevealed && (
          <>
            <Icon name="info" />
            <D id={block.summary} />
          </>
        )}
      </p>
      {touched && (
        <button type="button" className="secondary reset" onClick={reset}>
          <Icon name="flip" />
          <D id={block.reset} />
        </button>
      )}
    </div>
  );
}
