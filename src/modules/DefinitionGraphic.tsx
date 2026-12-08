import type { DefinitionGraphicBlock } from '../content/schema';
import { D } from '../lib/text';
import { Bubble, Corner, HLine, Person, VArrow } from '../components/Pictograms';

function Head() {
  return (
    <svg className="g7-head" viewBox="0 0 12 9" aria-hidden="true" focusable="false">
      <path d="M1 1l5 6 5-6" />
    </svg>
  );
}

/**
 * G-7 Definitionsgrafik (Freigabe 2026-11-25; MEDIEN_KONZEPTE.md, Abschnitte 4 und 11.1). Die Beschriftungen sind
 * die Definition aus Z. 29 selbst, in sechs zeichengleichen Teilstücken (E-147 bis E-152). Im Dokument stehen sie
 * in Lesereihenfolge; mit je einem Leerzeichen verbunden ergeben sie genau den Definitionssatz. Z. 29 bleibt
 * vollständig im Definitionskasten darüber; die Grafik ist für Screenreader ausgeblendet, damit die Definition nicht
 * doppelt vorgelesen wird.
 *
 * Breit (ab ca. 520 px Grafikbreite): oben die Bahn der Ich-Person (gefüllt, Gedankenblase), unten die Bahn der
 * zusammenarbeitenden Person (gestrichelt, angenommen), Deutungspfeil vom einen zum nächsten Arbeitsschritt; die
 * Zeitachse trägt Teil 2 und Teil 5. Schmal: eine Spalte, Teil 1 bis 6 untereinander, links die Personen.
 */
export function DefinitionGraphic({ block }: { block: DefinitionGraphicBlock }) {
  const [p1, p2, p3, p4, p5, p6] = block.parts;
  return (
    <div className="graphic g7" aria-hidden="true" data-graphic="G-7">
      <div className="g7-wrap">
        <div className="g7-grid">
          <span className="g7-band g7-band-me" />
          <span className="g7-band g7-band-other" />
          <div className="g7-cell g7-me-cell">
            <span className="pict-at g7-me">
              <Person variant="filled" />
            </span>
            <span className="pict-at on-top g7-bubble">
              <Bubble />
            </span>
            <span className="g7-vline g7-narrow" />
          </div>
          <D id={p1} className="g7-part g7-part1" />
          <D id={p2} className="g7-part g7-part2" />
          {/* Deutungspfeil: breit über die obere Bahn und nach unten, schmal senkrecht zwischen den Personen */}
          <div className="g7-cell g7-w-before g7-wide">
            <HLine from={84} to="end" />
          </div>
          <div className="g7-cell g7-w-mid g7-wide">
            <HLine from="start" to="end" />
          </div>
          <div className="g7-cell g7-w-after g7-wide">
            <Corner x={22} side="left" dir="down" />
          </div>
          <div className="g7-cell g7-w-link g7-wide">
            <span className="pict-at is-full" style={{ left: 16, top: 0 }}>
              <VArrow dir="down" kind="interpret" />
            </span>
          </div>
          <div className="g7-cell g7-n-link g7-narrow">
            <span className="g7-vline" />
            <Head />
          </div>
          <D id={p3} className="g7-part g7-part3" />
          <div className="g7-cell g7-other-cell">
            <span className="pict-at g7-other">
              <Person variant="assumed" />
            </span>
          </div>
          <D id={p4} className="g7-part g7-part4" />
          <D id={p5} className="g7-part g7-part5" />
          <D id={p6} className="g7-part g7-part6" />
          <span className="axis-line g7-axis g7-wide" />
        </div>
      </div>
      <D as="p" id={block.note} className="graphic-note" />
    </div>
  );
}
