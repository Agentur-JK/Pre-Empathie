import type { PerspectiveAnalysisBlock } from '../content/schema';
import { D } from '../lib/text';
import { At, Badge, Bubble, Corner, HLine, Person, VArrow } from '../components/Pictograms';
import { GEO, LaneDiagram, type LaneCells } from '../components/LaneDiagram';

type Example = PerspectiveAnalysisBlock['examples'][number];
type Graphic = NonNullable<PerspectiveAnalysisBlock['graphic']>;

/**
 * G-6 Perspektiv-Grafik (Freigabe 2026-11-25; MEDIEN_KONZEPTE.md, Abschnitt 2). Erscheint nur zusammen mit der
 * Auflösung, also nach der eigenen Wahl oder nach „Auflösung zeigen“, und wird aus denselben Daten erzeugt wie die
 * Auflösungstabelle (wer, wessen, Art):
 * ① gefüllt auf der Bahn der Person, die vorausdenkt, mit Gedankenblase;
 * ② gestrichelt bei „Nachher“ auf der Bahn der Person, deren Denken oder Handeln angenommen wird, mit Etikett;
 * ③ Handlungspfeil von der vorausdenkenden zur anderen Person, noch bei „Vorher“.
 * Für Screenreader ausgeblendet: Die Tabelle darunter ist der vollständige Textersatz.
 */
export function PerspectiveGraphic({ block, example, graphic }: { block: PerspectiveAnalysisBlock; example: Example; graphic: Graphic }) {
  const thinkerTop = example.who === 'self';
  const dir = thinkerTop ? 'down' : 'up';
  const kind = example.kind === 'think' ? block.kinds.think : block.kinds.act;

  const thinker: LaneCells = {
    before: (
      <>
        <At x={0} y={16} className="g6-n1">
          <Badge n={1} />
        </At>
        <At x={GEO.xBefore - 14} y={GEO.personTop}>
          <Person variant="filled" />
        </At>
        <At x={54} y={0} className="on-top">
          <Bubble />
        </At>
        <HLine from={84} to="end" />
      </>
    ),
    mid: <HLine from="start" to="end" />,
    after: <Corner x={GEO.xAfter} side="left" dir={dir} />,
  };
  const other: LaneCells = {
    before: (
      <At x={GEO.xBefore - 14} y={GEO.personTop}>
        <Person variant="neutral" />
      </At>
    ),
    after: (
      <>
        <At x={GEO.xAfter - 14} y={GEO.personTop} className="g6-n2-person">
          <Person variant="assumed" />
        </At>
        <At x={42} y={2} className="g6-n2">
          <Badge n={2} />
        </At>
        <At x={42} y={30}>
          <D id={kind} className="pict-tag" />
        </At>
      </>
    ),
  };

  return (
    <div className="graphic g6" aria-hidden="true" data-graphic="G-6" data-thinker={thinkerTop ? 'top' : 'bottom'}>
      <LaneDiagram
        labels={[<D key="s" id={block.self} />, <D key="o" id={example.counterpart} />]}
        top={thinkerTop ? thinker : other}
        bottom={thinkerTop ? other : thinker}
        link={{
          before: (
            <>
              <At x={GEO.xBefore - 6} className="is-full">
                <VArrow dir={dir} kind="act" />
              </At>
              <At x={GEO.xBefore + 10} y={6} className="g6-n3">
                <Badge n={3} />
              </At>
            </>
          ),
          after: (
            <At x={GEO.xAfter - 6} className="is-full">
              <VArrow dir={dir} kind="interpret" />
            </At>
          ),
        }}
        axis={{ before: graphic.before, after: graphic.after }}
      />
      <D as="p" id={graphic.note} className="graphic-note" />
    </div>
  );
}
