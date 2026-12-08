import { useEffect, useRef, useState } from 'react';
import type { TimeReversalBlock } from '../content/schema';
import { D } from '../lib/text';
import { Icon } from '../components/Icon';
import { At, Bubble, Corner, HLine, Person, VArrow } from '../components/Pictograms';
import { GEO, LaneDiagram } from '../components/LaneDiagram';

const REDUCE = '(prefers-reduced-motion: reduce)';

function prefersReducedMotion() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(REDUCE).matches;
}

/**
 * ANI-2 Zeitumkehr (Freigabe 2026-11-25; MEDIEN_KONZEPTE.md, Abschnitt 3; Z. 18: „Ich drehe quasi das Vorher und
 * das Nachher um.“). Zwei Zeilen untereinander, je zwei Bahnen über der Zeitachse:
 * - Empathie (Z. 19): Beim Gegenüber ist vorher etwas passiert; die empathische Person deutet es nachher
 *   (Deutungspfeil zurück nach links).
 * - Pre-Empathie (Z. 20): Die empathische Person deutet vorher, was beim Gegenüber nachher passieren wird
 *   (Deutungspfeil nach rechts).
 *
 * Das Endbild steht immer da, auch ohne Animation und bei „Bewegung reduzieren“ (dann ohne Knopf). Die Animation
 * startet nur auf Knopfdruck, läuft einmal (ca. 7 s, keine Schleife, keine Blitze) und lässt sich wiederholen. Sie
 * zeigt nur das Endbild im Aufbau: In der Zeile „Pre-Empathie“ beginnen beide Personen an ihren Plätzen aus der
 * Zeile „Empathie“ und tauschen sie. Keine Ansage, keine neuen Aussagen; der Textersatz sind Z. 18 bis Z. 20.
 */
export function TimeReversal({ block }: { block: TimeReversalBlock }) {
  const ref = useRef<HTMLDivElement>(null);
  const running = useRef<Animation[]>([]);
  const [reduced, setReduced] = useState(prefersReducedMotion);
  const [played, setPlayed] = useState(false);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(REDUCE);
    const update = () => {
      setReduced(mq.matches);
      if (mq.matches) running.current.forEach((a) => a.cancel());
    };
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  useEffect(() => () => running.current.forEach((a) => a.cancel()), []);

  const play = () => {
    setPlayed(true);
    const root = ref.current;
    if (!root || prefersReducedMotion() || typeof root.animate !== 'function') return;
    running.current.forEach((a) => a.cancel());
    const list: Animation[] = [];
    const all = (key: string) => [...root.querySelectorAll<HTMLElement>(`[data-ani="${key}"]`)];
    const run = (key: string, frames: Keyframe[], delay: number, duration: number) =>
      all(key).forEach((el) => list.push(el.animate(frames, { delay, duration, fill: 'backwards', easing: 'ease-in-out' })));
    const fade = (key: string, delay: number, duration = 450) => run(key, [{ opacity: 0 }, { opacity: 1 }], delay, duration);
    const wipe = (key: string, from: 'left' | 'right' | 'top', delay: number, duration = 300) => {
      const start = { left: 'inset(0 100% 0 0)', right: 'inset(0 0 0 100%)', top: 'inset(0 0 100% 0)' }[from];
      run(key, [{ clipPath: start }, { clipPath: 'inset(0 0 0 0)' }], delay, duration);
    };
    /** In der Zeile „Pre-Empathie“ beginnt eine Person am Platz ihres Gegenstücks aus der Zeile „Empathie“. */
    const swap = (key: string, startKey: string, delay: number, duration: number) => {
      const el = root.querySelector<HTMLElement>(`[data-ani="${key}"]`);
      const person = (k: string) => root.querySelector(`[data-ani="${k}"] .pict-person`);
      const from = person(startKey);
      const to = person(key);
      if (!el || !from || !to) return;
      const dx = from.getBoundingClientRect().left - to.getBoundingClientRect().left;
      const at = `translateX(${dx}px)`;
      list.push(
        el.animate(
          [
            { opacity: 0, transform: at },
            { opacity: 1, transform: at, offset: 0.15 },
            { opacity: 1, transform: 'translateX(0)' },
          ],
          { delay, duration, fill: 'backwards', easing: 'ease-in-out' },
        ),
      );
    };

    fade('frame', 0, 600);
    // Empathie: Z. 19
    fade('emp-title', 900);
    fade('emp-other', 1000);
    fade('emp-thinker', 1600);
    wipe('emp-line-1', 'right', 2200, 250);
    wipe('emp-line-2', 'right', 2450);
    wipe('emp-line-3', 'right', 2750, 250);
    wipe('emp-line-4', 'top', 3000);
    // Umkehr: Z. 18
    swap('pre-thinker', 'emp-thinker', 3500, 1900);
    swap('pre-other', 'emp-other', 3500, 1900);
    run('pre-other-was', [{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], 3500, 2100);
    run('pre-other-now', [{ opacity: 0 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }], 3500, 2100);
    // Pre-Empathie: Z. 20
    fade('pre-bubble', 5400, 300);
    fade('pre-title', 5500);
    fade('pre-event', 5600);
    wipe('pre-line-1', 'left', 5900, 250);
    wipe('pre-line-2', 'left', 6150);
    wipe('pre-line-3', 'left', 6450, 250);
    wipe('pre-line-4', 'top', 6700);
    running.current = list;
  };

  const { thinker, other } = block.persons;
  const labels = (k: string): [JSX.Element, JSX.Element] => [<D key={`${k}t`} id={thinker} />, <D key={`${k}o`} id={other} />];

  return (
    <div className="graphic ani2" data-graphic="ANI-2">
      <div className="ani2-rows" ref={ref} aria-hidden="true">
        <div className="ani2-row">
          <D as="p" id={block.titles.empathy} className="ani2-title" extra={{ 'data-ani': 'emp-title' }} />
          <LaneDiagram
            frameAni="frame"
            labels={labels('e')}
            top={{
              after: (
                <>
                  <HLine from="start" to={6} ani="emp-line-1" />
                  <At x={4} y={0} className="on-top" ani="emp-thinker">
                    <Bubble side="left" />
                  </At>
                  <At x={34} y={GEO.personTop} ani="emp-thinker">
                    <Person variant="filled" />
                  </At>
                </>
              ),
              mid: <HLine from="start" to="end" ani="emp-line-2" />,
              before: <Corner x={GEO.xBefore} side="right" dir="down" ani="emp-line-3" />,
            }}
            link={{
              before: (
                <At x={GEO.xBefore - 6} className="is-full" ani="emp-line-4">
                  <VArrow dir="down" kind="interpret" />
                </At>
              ),
            }}
            bottom={{
              spanBefore: true,
              before: (
                <span data-ani="emp-other">
                  <At x={GEO.xBefore - 14} y={GEO.personTop}>
                    <Person variant="neutral" />
                  </At>
                  <At x={GEO.xBefore + 20} y={16} className="ani2-event">
                    <D id={block.events.past} className="pict-tag is-plain" />
                  </At>
                </span>
              ),
            }}
            axis={block.axis}
          />
        </div>
        <div className="ani2-row">
          <D as="p" id={block.titles.pre} className="ani2-title" extra={{ 'data-ani': 'pre-title' }} />
          <LaneDiagram
            frameAni="frame"
            labels={labels('p')}
            top={{
              before: (
                <>
                  <At x={GEO.xBefore - 14} y={GEO.personTop} ani="pre-thinker">
                    <Person variant="filled" />
                  </At>
                  <At x={54} y={0} className="on-top" ani="pre-bubble">
                    <Bubble />
                  </At>
                  <HLine from={84} to="end" ani="pre-line-1" />
                </>
              ),
              mid: <HLine from="start" to="end" ani="pre-line-2" />,
              after: <Corner x={GEO.xAfter} side="left" dir="down" ani="pre-line-3" />,
            }}
            link={{
              after: (
                <At x={GEO.xAfter - 6} className="is-full" ani="pre-line-4">
                  <VArrow dir="down" kind="interpret" />
                </At>
              ),
            }}
            bottom={{
              after: (
                <>
                  <At x={GEO.xAfter - 14} y={GEO.personTop} ani="pre-other">
                    {/* beim Tauschen zuerst grau wie in der Zeile „Empathie“, am Ziel gestrichelt (angenommen) */}
                    <span className="ani2-stack">
                      <span data-ani="pre-other-was" className="ani2-was">
                        <Person variant="neutral" />
                      </span>
                      <span data-ani="pre-other-now" className="ani2-now">
                        <Person variant="assumed" />
                      </span>
                    </span>
                  </At>
                  <At x={GEO.xAfter + 20} y={16} className="ani2-event" ani="pre-event">
                    <D id={block.events.future} className="pict-tag is-plain" />
                  </At>
                </>
              ),
            }}
            axis={block.axis}
          />
        </div>
        <D as="p" id={block.note} className="graphic-note" idAttr="ani2-hinweis" />
      </div>
      {!reduced && (
        <button type="button" className="secondary ani2-play" onClick={play} aria-describedby="ani2-hinweis">
          <Icon name="flip" />
          <D id={played ? block.replay : block.play} />
        </button>
      )}
    </div>
  );
}
