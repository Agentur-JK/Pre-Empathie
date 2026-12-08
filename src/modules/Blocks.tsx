import type { Block, FigureBlock, InnerBlock, LevelTableBlock } from '../content/schema';
import { D, Orig } from '../lib/text';
import { Icon, type IconName } from '../components/Icon';
import { PerspectiveAnalysis } from './PerspectiveAnalysis';
import { Reflection } from './Reflection';
import { TermCards } from './TermCards';
import { LevelGraphic } from './LevelGraphic';
import { Reproduction } from './Reproduction';
import { TimeReversal } from './TimeReversal';
import { DefinitionGraphic } from './DefinitionGraphic';

const NOTE_ICON: Record<'remember' | 'tip' | 'info', IconName> = { remember: 'remember', tip: 'tip', info: 'info' };

/**
 * Abbildungsrahmen: Platzhalter oder eigene Nachbildung (G-1, G-2; Freigabe 2026-11-25). Die Original-Bildunterschrift
 * steht immer vollständig darunter; eine Nachbildung ist sichtbar und für Screenreader als solche gekennzeichnet (E-153).
 */
function Figure({ block }: { block: FigureBlock }) {
  const r = block.reproduction;
  return (
    <figure className="figure">
      {r ? (
        <div className="figure-frame is-reproduction">
          {block.marker !== undefined && <Orig line={block.marker} className="figure-marker" />}
          <Reproduction r={r} />
          <D as="p" id={r.note} className="figure-note repro-note" />
        </div>
      ) : (
        <div className="figure-placeholder">
          <Icon name="figure" className="figure-icon" />
          {block.marker !== undefined && <Orig line={block.marker} className="figure-marker" />}
          {block.placeholder && <D as="p" id={block.placeholder} className="figure-note" />}
        </div>
      )}
      <Orig as="figcaption" line={block.caption} className="figure-caption" />
    </figure>
  );
}

function LevelTable({ block }: { block: LevelTableBlock }) {
  return (
    <div className="level-table">
      <LevelGraphic block={block} />
      <div className="table-scroll" role="region" aria-labelledby="ebenen-titel" tabIndex={0}>
        <table>
          <D as="caption" id={block.caption} idAttr="ebenen-titel" />
          <thead>
            <tr>
              {block.columns.map((c) => (
                <D key={c} as="th" id={c} extra={{ scope: 'col' }} />
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((r) => (
              <tr key={r.header}>
                <D as="th" id={r.header} extra={{ scope: 'row' }} />
                {r.cells.map((c, i) => (
                  <D key={i} as="td" id={c} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <D as="p" id={block.note} className="table-note" />
    </div>
  );
}

function InnerBlockView({ block, moduleAnchor }: { block: InnerBlock; moduleAnchor: string }) {
  switch (block.type) {
    case 'heading':
      return <Orig as="h3" line={block.line} className="orig-heading" />;
    case 'paragraph':
      return block.variant === 'definition' ? (
        <div className="definition">
          <Orig line={block.line} />
        </div>
      ) : (
        <Orig line={block.line} />
      );
    case 'figure':
      return <Figure block={block} />;
    case 'levelTable':
      return <LevelTable block={block} />;
    case 'exampleList':
      return (
        <ul className="example-tiles">
          {block.lines.map((l) => (
            <Orig key={l} as="li" line={l} />
          ))}
        </ul>
      );
    case 'note':
      return (
        <p className={`note note-${block.kind}`}>
          <Icon name={NOTE_ICON[block.kind]} />
          <D id={block.text} />
        </p>
      );
    case 'contrast':
      return (
        <div className="contrast">
          {/* Die früheren Zeitpfeile G-4 entfallen seit 2026-11-25; ANI-2 direkt darunter zeigt die Zeitrichtung. */}
          <div className="contrast-col contrast-back">
            <Orig line={block.lines[0]} />
          </div>
          <div className="contrast-col contrast-forward">
            <Orig line={block.lines[1]} />
          </div>
        </div>
      );
    case 'instruction':
      return (
        <p className="instruction">
          <Icon name="hand" />
          <D id={block.text} />
        </p>
      );
    case 'timeReversal':
      return <TimeReversal block={block} />;
    case 'definitionGraphic':
      return <DefinitionGraphic block={block} />;
    case 'videoPlaceholder':
      // VID-1 (Freigabe 2026-11-25): nur Text und Symbol – kein video-Element, kein Knopf, keine Bedienleiste
      return (
        <div className="video-placeholder" data-placeholder="VID-1">
          <Icon name="film" className="video-placeholder-icon" />
          <D as="p" id={block.text} />
        </div>
      );
    case 'perspectiveAnalysis':
      return <PerspectiveAnalysis block={block} />;
    case 'reflection':
      return <Reflection block={block} />;
    case 'termCards':
      return <TermCards block={block} moduleAnchor={moduleAnchor} />;
  }
}

export function Blocks({ blocks, moduleAnchor }: { blocks: Block[]; moduleAnchor: string }) {
  return (
    <>
      {blocks.map((b, i) =>
        b.type === 'optionalSection' ? (
          <section key={i} className="optional-section" aria-labelledby={`${moduleAnchor}-vertiefung`}>
            <D as="h4" id={b.heading} idAttr={`${moduleAnchor}-vertiefung`} className="optional-heading" />
            {b.blocks.map((ib, j) => (
              <InnerBlockView key={j} block={ib} moduleAnchor={moduleAnchor} />
            ))}
          </section>
        ) : (
          <InnerBlockView key={i} block={b} moduleAnchor={moduleAnchor} />
        ),
      )}
    </>
  );
}
