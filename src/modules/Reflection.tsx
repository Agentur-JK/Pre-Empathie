import { useRef, useState } from 'react';
import type { ReflectionBlock } from '../content/schema';
import { D, t } from '../lib/text';
import { Icon } from '../components/Icon';

/**
 * M5: Notizen zur eigenen Zusammenarbeit (P-2). Nur im Arbeitsspeicher – kein Speichern, kein Senden.
 * Kopieren und Export als Textdatei erfolgen ausschließlich im Browser.
 * Leeren (Entscheidung 2026-11-25): Der Knopf ist deaktiviert, solange alle Felder leer sind; die Rückfrage gibt es
 * nur, wenn Notizen vorhanden sind (leert man die Felder von Hand, schließt sie sich). Beim Öffnen der Rückfrage
 * verschwindet eine vorherige Statusmeldung.
 */
export function Reflection({ block }: { block: ReflectionBlock }) {
  const [notes, setNotes] = useState<string[]>(() => block.prompts.map(() => ''));
  const [status, setStatus] = useState<{ id: string; seq: number } | null>(null);
  const [confirming, setConfirming] = useState(false);
  const firstField = useRef<HTMLTextAreaElement>(null);
  const clearButton = useRef<HTMLButtonElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);

  const say = (id: string) => setStatus((s) => ({ id, seq: (s?.seq ?? 0) + 1 }));
  const isEmpty = notes.every((n) => n.trim() === '');
  const body = () =>
    block.prompts.map((p, i) => `${t(p)}\n${notes[i].trim() ? notes[i].trim() : t(block.file.emptyAnswer)}`).join('\n\n');

  const copy = async () => {
    if (isEmpty) return say(block.status.empty);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('keine Zwischenablage');
      await navigator.clipboard.writeText(`${body()}\n`);
      say(block.status.copied);
    } catch {
      say(block.status.copyFailed);
    }
  };

  const exportFile = () => {
    if (isEmpty) return say(block.status.empty);
    const date = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const text = `${t(block.file.header)}\n${t(block.file.date, { Datum: date })}\n\n${body()}\n`;
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = t(block.file.name);
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    say(block.status.exported);
  };

  const askClear = () => {
    if (isEmpty) return;
    setStatus(null);
    setConfirming(true);
    window.requestAnimationFrame(() => cancelButton.current?.focus());
  };
  const cancelClear = () => {
    setConfirming(false);
    window.requestAnimationFrame(() => clearButton.current?.focus());
  };
  const doClear = () => {
    setNotes(block.prompts.map(() => ''));
    setConfirming(false);
    say(block.status.cleared);
    window.requestAnimationFrame(() => firstField.current?.focus());
  };

  return (
    <section className="reflection" aria-labelledby="notizen-titel">
      <D as="h3" id={block.heading} idAttr="notizen-titel" className="reflection-heading" />
      <D as="p" id={block.intro} className="reflection-intro" />
      <p className="reflection-privacy">
        <Icon name="lock" />
        <D id={block.privacy} />
      </p>
      {block.prompts.map((p, i) => (
        <div className="field" key={p}>
          <label htmlFor={`notiz-${i + 1}`}>
            <D id={p} />
          </label>
          <textarea
            id={`notiz-${i + 1}`}
            ref={i === 0 ? firstField : undefined}
            rows={3}
            value={notes[i]}
            autoComplete="off"
            onChange={(e) => {
              const next = notes.map((n, j) => (j === i ? e.target.value : n));
              setNotes(next);
              if (next.every((n) => n.trim() === '')) setConfirming(false);
            }}
          />
        </div>
      ))}
      <div className="reflection-actions">
        <button type="button" onClick={copy}>
          <Icon name="copy" />
          <D id={block.actions.copy} />
        </button>
        <button type="button" onClick={exportFile}>
          <Icon name="download" />
          <D id={block.actions.export} />
        </button>
        <button
          type="button"
          className="secondary"
          ref={clearButton}
          onClick={askClear}
          disabled={isEmpty}
          aria-expanded={confirming}
        >
          <Icon name="trash" />
          <D id={block.actions.clear} />
        </button>
      </div>
      {confirming && (
        <div className="confirm" role="group" aria-labelledby="leeren-frage">
          <D as="p" id={block.confirm.question} idAttr="leeren-frage" />
          <div className="confirm-actions">
            <button type="button" className="danger" onClick={doClear}>
              <D id={block.confirm.yes} />
            </button>
            <button type="button" className="secondary" ref={cancelButton} onClick={cancelClear}>
              <D id={block.confirm.no} />
            </button>
          </div>
        </div>
      )}
      <p className="reflection-status" role="status">
        {status && <D key={status.seq} id={status.id} />}
      </p>
    </section>
  );
}
