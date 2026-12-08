import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { TermCardsBlock } from '../content/schema';
import { D, Orig, label } from '../lib/text';
import { Icon } from '../components/Icon';

type Card = TermCardsBlock['cards'][number];

function TermCard({
  card,
  n,
  total,
  headingId,
  block,
  flipped,
  onFlip,
  focusRequest,
}: {
  card: Card;
  n: number;
  total: number;
  headingId: string;
  block: TermCardsBlock;
  flipped: boolean;
  onFlip: (to: boolean, focus: boolean) => void;
  focusRequest: 'back' | 'front' | null;
}) {
  const back = useRef<HTMLDivElement>(null);
  const backText = useRef<HTMLElement>(null);
  const flipButton = useRef<HTMLButtonElement>(null);

  // Verdeckte Rückseite: im DOM, aber verborgen; die Browser-Suche findet sie (hidden="until-found").
  useLayoutEffect(() => {
    const el = back.current;
    if (!el) return;
    if (flipped) el.removeAttribute('hidden');
    else el.setAttribute('hidden', 'until-found');
  }, [flipped]);

  useEffect(() => {
    const el = back.current;
    if (!el) return;
    const onMatch = () => onFlip(true, false);
    el.addEventListener('beforematch', onMatch);
    return () => el.removeEventListener('beforematch', onMatch);
  }, [onFlip]);

  useEffect(() => {
    if (focusRequest === 'back') backText.current?.focus();
    if (focusRequest === 'front') flipButton.current?.focus();
  }, [focusRequest]);

  // Der Begriff ist der Kopf der Karte und bleibt beim Umdrehen an derselben Stelle (Entscheidung 2026-11-25);
  // nur der Inhalt darunter wechselt. Er benennt die Rückseite (Gruppe) und beschreibt beide Knöpfe, damit
  // Screenreader auch nach dem Umdrehen sagen, zu welcher Karte Text und Knopf gehören. Kein neuer Text.
  return (
    <li className={flipped ? 'term-card is-flipped' : 'term-card'} {...label(block.cardLabel, { n, total })}>
      <D as="h5" id={card.term} lang={card.lang} className="card-term" idAttr={headingId} />
      <div className="card-front" hidden={flipped}>
        <D as="p" id={block.prompt} className="card-prompt" />
        <button type="button" ref={flipButton} onClick={() => onFlip(true, true)} aria-describedby={headingId}>
          <Icon name="flip" />
          <D id={block.flip} />
        </button>
      </div>
      <div className="card-back" ref={back} hidden role="group" aria-labelledby={headingId}>
        <div className="card-back-inner">
          <Orig line={card.line} tabIndex={-1} elRef={backText} className="card-text" />
          <button type="button" className="secondary" onClick={() => onFlip(false, true)} aria-describedby={headingId}>
            <Icon name="flip" />
            <D id={block.unflip} />
          </button>
        </div>
      </div>
    </li>
  );
}

/** M6: acht Lernkarten; Rückseite = vollständiger Originalabsatz (P-3). Kein Speichern. */
export function TermCards({ block, moduleAnchor }: { block: TermCardsBlock; moduleAnchor: string }) {
  const total = block.cards.length;
  const [flipped, setFlipped] = useState<boolean[]>(() => block.cards.map(() => false));
  const [focus, setFocus] = useState<{ i: number; side: 'back' | 'front'; seq: number } | null>(null);
  const [interacted, setInteracted] = useState(false);
  const allFlipped = flipped.every(Boolean);

  const flipOne = (i: number) => (to: boolean, withFocus: boolean) => {
    setInteracted(true);
    setFlipped((prev) => (prev[i] === to ? prev : prev.map((f, j) => (j === i ? to : f))));
    if (withFocus) setFocus((f) => ({ i, side: to ? 'back' : 'front', seq: (f?.seq ?? 0) + 1 }));
  };
  // stabile Rückruffunktionen je Karte (für den beforematch-Listener)
  const handlers = useRef(block.cards.map((_, i) => flipOne(i)));

  const toggleAll = () => {
    setInteracted(true);
    setFocus(null);
    setFlipped(block.cards.map(() => !allFlipped));
  };

  return (
    <div className="term-cards">
      <div className="cards-tools">
        <button type="button" className="secondary" onClick={toggleAll} aria-controls={`${moduleAnchor}-karten`}>
          <Icon name="flip" />
          <D id={allFlipped ? block.unflipAll : block.flipAll} />
        </button>
      </div>
      <ul className="cards-grid" id={`${moduleAnchor}-karten`} data-animate={interacted ? 'true' : undefined}>
        {block.cards.map((c, i) => (
          <TermCard
            key={c.line}
            card={c}
            n={i + 1}
            total={total}
            headingId={`${moduleAnchor}-karte-${i + 1}`}
            block={block}
            flipped={flipped[i]}
            onFlip={handlers.current[i]}
            focusRequest={focus?.i === i ? focus.side : null}
          />
        ))}
      </ul>
    </div>
  );
}
