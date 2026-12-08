import type { FigureBlock } from '../content/schema';
import { D } from '../lib/text';
import { Person } from '../components/Pictograms';

type Repro = NonNullable<FigureBlock['reproduction']>;

function RoleArrow() {
  return (
    <svg className="g1-arrow" viewBox="0 0 12 30" aria-hidden="true" focusable="false">
      <path className="pict-shaft" d="M6 0v26" />
      <path className="pict-head" d="M1 21l5 7 5-7" />
    </svg>
  );
}

/**
 * G-1: Nachbildung der Abbildung 001f nur nach der Bildbeschreibung in Z. 7 (Freigabe 2026-11-25): zwei gleich
 * gezeichnete Personen, an jeder ein Beschriftungspfeil mit ihrer Rolle. Kein Pfeil zwischen den Personen, weil die
 * Beschreibung keinen nennt. Die Namen „ich“ und „Gegenüber“ (E-115, E-116) erscheinen erst nach ihrer Freigabe.
 */
function G1({ r }: { r: Extract<Repro, { kind: 'G-1' }> }) {
  return (
    <div className="g1">
      {r.roles.map((role, i) => (
        <div key={role} className="g1-person">
          <D id={role} className="g1-role" />
          <RoleArrow />
          <Person variant="neutral" />
          {r.names && <D id={r.names[i]} className="g1-name" />}
        </div>
      ))}
    </div>
  );
}

/**
 * G-2: Nachbildung der Abbildung 002 nur nach Bildunterschrift und Beschreibung in Z. 27 (Freigabe 2026-11-25):
 * Die linke Person denkt; in ihrer Gedankenblase steht das Gegenüber, angenommen (gestrichelt), mit eigener kleiner
 * Gedankenblase – sie denkt darüber nach, was ihr Gegenüber denkt. Keine Wörter, keine Zeitachse („gerade denkt“).
 */
function G2() {
  return (
    <svg className="g2" viewBox="0 0 240 150" aria-hidden="true" focusable="false">
      <g className="g2-bubble">
        <circle cx="70" cy="86" r="3.5" />
        <circle cx="80" cy="74" r="5.5" />
        <ellipse cx="128" cy="44" rx="56" ry="38" />
      </g>
      {/* angenommenes Gegenüber mit eigener Gedankenblase, in der großen Blase */}
      <g transform="translate(92 30)">
        <svg x="0" y="0" width="32" height="40" viewBox="0 0 32 40" className="pict-person is-assumed" overflow="visible">
          <circle cx="16" cy="9" r="7" />
          <path d="M4 39v-9a12 12 0 0 1 24 0v9z" />
        </svg>
        <g className="g2-small-bubble">
          <circle cx="34" cy="6" r="1.6" />
          <circle cx="38.5" cy="1" r="2.2" />
          <ellipse cx="50" cy="-8" rx="10" ry="7" />
        </g>
      </g>
      <svg x="38" y="96" width="40" height="50" viewBox="0 0 32 40" className="pict-person is-filled" overflow="visible">
        <circle cx="16" cy="9" r="7" />
        <path d="M4 39v-9a12 12 0 0 1 24 0v9z" />
      </svg>
      <svg x="168" y="96" width="40" height="50" viewBox="0 0 32 40" className="pict-person is-neutral" overflow="visible">
        <circle cx="16" cy="9" r="7" />
        <path d="M4 39v-9a12 12 0 0 1 24 0v9z" />
      </svg>
    </svg>
  );
}

/** Die Nachbildung selbst; für Screenreader ausgeblendet, weil die Bildunterschrift die Abbildung beschreibt. */
export function Reproduction({ r }: { r: Repro }) {
  return (
    <div className="repro-graphic" aria-hidden="true" data-graphic={r.kind}>
      {r.kind === 'G-1' ? <G1 r={r} /> : <G2 />}
    </div>
  );
}
