/**
 * Gemeinsame Bildsprache der eigenen Grafiken (planning/MEDIEN_KONZEPTE.md, Abschnitt 1; Freigabe 2026-11-25).
 * Nur Inline-SVG im Build, keine Bilddateien, keine Anfragen. Alle Teile sind dekorativ (aria-hidden); was sie
 * zeigen, steht als Original- oder freigegebener Text auf der Seite.
 *
 * - Person ohne Gesicht: gefüllt = denkt bzw. deutet; gestrichelt = in Gedanken angenommen; grau = beteiligt.
 * - Gedankenblase = „in Gedanken“.
 * - Deutungspfeil gestrichelt, Handlungspfeil durchgezogen, Zeitachse mit Pfeilspitze nach rechts.
 */
import type { CSSProperties, ReactNode } from 'react';

export type PersonVariant = 'filled' | 'assumed' | 'neutral';

const svgProps = { 'aria-hidden': true, focusable: false } as const;

export function Person({ variant, className, style }: { variant: PersonVariant; className?: string; style?: CSSProperties }) {
  return (
    <svg
      {...svgProps}
      className={`pict-person is-${variant}${className ? ` ${className}` : ''}`}
      viewBox="0 0 32 40"
      style={style}
      data-variant={variant}
    >
      <circle cx="16" cy="9" r="7" />
      <path d="M4 39v-9a12 12 0 0 1 24 0v9z" />
    </svg>
  );
}

/** Gedankenblase; side = Seite der Person, an der sie steht (Schweif zeigt zur Person). */
export function Bubble({ side = 'right', className, style }: { side?: 'left' | 'right'; className?: string; style?: CSSProperties }) {
  return (
    <svg {...svgProps} className={`pict-bubble is-${side}${className ? ` ${className}` : ''}`} viewBox="0 0 30 24" style={style}>
      <circle cx="3.5" cy="20.5" r="1.8" />
      <circle cx="8.5" cy="16" r="2.6" />
      <ellipse cx="19" cy="9" rx="10" ry="7.5" />
    </svg>
  );
}

/** Senkrechter Pfeil über die volle Höhe der Verbindungszeile. */
export function VArrow({ dir, kind, className, style }: { dir: 'up' | 'down'; kind: 'interpret' | 'act'; className?: string; style?: CSSProperties }) {
  const head = dir === 'down' ? 'M1 25l5 7 5-7' : 'M1 9l5-7 5 7';
  const line = dir === 'down' ? 'M6 0v30' : 'M6 4v30';
  return (
    <svg
      {...svgProps}
      className={`pict-varrow is-${kind} is-${dir}${className ? ` ${className}` : ''}`}
      viewBox="0 0 12 34"
      preserveAspectRatio="none"
      style={style}
    >
      <path className="pict-shaft" d={line} />
      <path className="pict-head" d={kind === 'act' ? `${head}z` : head} />
    </svg>
  );
}

/** Nummernkreis ①②③ wie die Fragenummern in M4; nur Ziffer (keine eigene Text-Kennung nötig). */
export function Badge({ n, style, className }: { n: number; style?: CSSProperties; className?: string }) {
  return (
    <span className={`pict-badge${className ? ` ${className}` : ''}`} style={style}>
      {n}
    </span>
  );
}

/** Absolut gesetztes Teil einer Zelle (Koordinaten in px ab Zelle oben links). */
export function At({ x, y, children, className, ani }: { x: number; y?: number; children: ReactNode; className?: string; ani?: string }) {
  return (
    <span className={`pict-at${className ? ` ${className}` : ''}`} style={{ left: x, top: y ?? 0 }} data-ani={ani}>
      {children}
    </span>
  );
}

/**
 * Waagerechte Deutungslinie in Kopfhöhe. from/to in px; to = 'end' bis zum rechten Zellenrand, from = 'start' ab dem linken.
 */
export function HLine({ from, to, ani }: { from: number | 'start'; to: number | 'end'; ani?: string }) {
  const style: CSSProperties = {
    left: from === 'start' ? 0 : from,
    ...(to === 'end' ? { right: 0 } : { width: Math.max(0, to - (from === 'start' ? 0 : from)) }),
  };
  return <span className="pict-hline" style={style} data-ani={ani} />;
}

/**
 * Ecke der Deutungslinie: waagerecht vom Zellenrand (side) bis x, dann senkrecht zum oberen oder unteren Rand.
 */
export function Corner({ x, side, dir, ani }: { x: number; side: 'left' | 'right'; dir: 'up' | 'down'; ani?: string }) {
  return (
    <span
      className={`pict-corner from-${side} to-${dir}`}
      style={side === 'left' ? { left: 0, width: x + 1 } : { left: x - 1, right: 0 }}
      data-ani={ani}
    />
  );
}
