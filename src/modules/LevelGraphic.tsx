import type { LevelTableBlock } from '../content/schema';
import { D } from '../lib/text';

function Arrow() {
  return (
    <svg className="g5-arrow" viewBox="0 0 36 12" aria-hidden="true" focusable="false">
      <path className="pict-shaft" d="M1 6h30" />
      <path className="pict-head" d="M27 1l7 5-7 5" />
    </svg>
  );
}

/**
 * G-5 Ebenen-Grafik über der Ebenen-Tabelle in M3 (Freigabe 2026-11-25; MEDIEN_KONZEPTE.md, Abschnitt 5; Z. 10).
 * Feld A („einige Definitionen …“): je Person genau die eine Ebene, die die Quelle nennt.
 * Feld B („Überlegungen des Autors“): auf beiden Seiten die kognitiv-mentale Ebene kräftig und die emotionale Ebene
 * vollständig gezeichnet und beschriftet, aber nicht hervorgehoben (gestrichelt), mit Erläuterung E-154 –
 * die Ebene ist vorhanden, nur nicht Ausgangspunkt (Z. 10). Alle Beschriftungen kommen aus der Tabelle.
 * Für Screenreader ausgeblendet: Tabelle und Z. 10 sind der Textersatz; E-51 unter der Tabelle gilt für beide.
 */
export function LevelGraphic({ block }: { block: LevelTableBlock }) {
  const g = block.graphic;
  if (!g) return null;
  const [, first, second] = block.columns;
  const [a, b] = block.rows;
  return (
    <div className="graphic g5" aria-hidden="true" data-graphic="G-5">
      <div className="g5-field" data-field="A">
        <D as="p" id={a.header} className="g5-title" />
        <div className="g5-grid">
          <D id={first} className="g5-person" />
          <D id={second} className="g5-person g5-col3" />
          <D id={a.cells[0]} className="g5-level is-strong" />
          <Arrow />
          <D id={a.cells[1]} className="g5-level is-strong g5-col3" />
        </div>
      </div>
      <div className="g5-field" data-field="B">
        <D as="p" id={b.header} className="g5-title" />
        <div className="g5-grid">
          <D id={first} className="g5-person" />
          <D id={second} className="g5-person g5-col3" />
          <D id={b.cells[0]} className="g5-level is-strong" />
          <Arrow />
          <D id={b.cells[1]} className="g5-level is-strong g5-col3" />
          <D id={g.faint} className="g5-level is-faint" />
          <D id={g.faint} className="g5-level is-faint g5-col3" />
          <D as="p" id={g.faintNote} className="g5-faint-note" />
        </div>
      </div>
    </div>
  );
}
