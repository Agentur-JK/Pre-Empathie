import type { ReactNode } from 'react';
import { D } from '../lib/text';

/**
 * Zwei Bahnen über einer Zeitachse (G-6, ANI-2; planning/MEDIEN_KONZEPTE.md, Abschnitte 2 und 3).
 * Oben steht immer die erste Person (Ich-Person bzw. empathische Person), unten die zweite; die Zeit läuft von links
 * („Vorher“) nach rechts („Nachher“). Spalten: vorher | Zwischenraum | nachher; ab ca. 460 px Breite steht die
 * Bahnbeschriftung links daneben, darunter über der oberen bzw. unter der unteren Bahn (so kreuzen die
 * Verbindungen zwischen den Bahnen nie eine Beschriftung).
 *
 * Feste Geometrie in jeder Zelle (px ab oben links), damit Linien und Pfeile ohne Messung aneinander anschließen:
 * Person 28 × 35 ab y = 10, Deutungslinie in Höhe der Gedankenblase y = 12.
 */
export const GEO = {
  /** Mitte einer Person in der Spalte „vorher“ */
  xBefore: 40,
  /** Mitte einer Person in der Spalte „nachher“ */
  xAfter: 22,
  personTop: 10,
} as const;

export type LaneCells = { before?: ReactNode; mid?: ReactNode; after?: ReactNode; spanBefore?: boolean };

function Cells({ cells }: { cells: LaneCells }) {
  return (
    <>
      <div className={`lane-cell lane-before${cells.spanBefore ? ' is-span' : ''}`}>{cells.before}</div>
      {!cells.spanBefore && <div className="lane-cell lane-mid">{cells.mid}</div>}
      {!cells.spanBefore && <div className="lane-cell lane-after">{cells.after}</div>}
    </>
  );
}

export function LaneDiagram({
  labels,
  top,
  link,
  bottom,
  axis,
  className,
  frameAni,
}: {
  labels: [ReactNode, ReactNode];
  top: LaneCells;
  link: { before?: ReactNode; after?: ReactNode };
  bottom: LaneCells;
  axis: { before: string; after: string };
  className?: string;
  /** Kennzeichen für die Animation (ANI-2): Bahnen und Achse */
  frameAni?: string;
}) {
  return (
    <div className={`lanes${className ? ` ${className}` : ''}`}>
      <div className="lanes-grid">
        <div className="lane lane-top" data-ani={frameAni}>
          <div className="lane-label">{labels[0]}</div>
          <Cells cells={top} />
        </div>
        <div className="lane-link">
          <div className="lane-cell lane-before">{link.before}</div>
          <div className="lane-cell lane-after">{link.after}</div>
        </div>
        <div className="lane lane-bottom" data-ani={frameAni}>
          <div className="lane-label">{labels[1]}</div>
          <Cells cells={bottom} />
        </div>
        <div className="lane-axis" data-ani={frameAni}>
          <span className="axis-line" />
          <D id={axis.before} className="axis-label axis-before" />
          <D id={axis.after} className="axis-label axis-after" />
        </div>
      </div>
    </div>
  );
}
