import { useEffect, useState } from 'react';

export const CLOSING_ANCHOR = 'abschluss';

const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Höhe der mitlaufenden Navigation (damit Ziele nicht darunter verschwinden). */
export function navOffset(): number {
  const nav = document.querySelector<HTMLElement>('.section-nav');
  return nav ? nav.getBoundingClientRect().height : 0;
}

/**
 * Springt zu einem Abschnitt und setzt den Fokus auf dessen Überschrift.
 * instant: ohne Animation (Direktlink beim Laden, Neuladen, reduzierte Bewegung).
 */
export function jumpTo(anchor: string, { instant = false }: { instant?: boolean } = {}) {
  const target = document.getElementById(anchor);
  if (!target) return;
  const focusEl = target.querySelector<HTMLElement>('[data-jump-target]') ?? target;
  const top = target.getBoundingClientRect().top + window.scrollY - navOffset() - 12;
  window.scrollTo({ top: Math.max(0, top), behavior: instant || prefersReducedMotion() ? 'auto' : 'smooth' });
  focusEl.focus({ preventScroll: true });
}

/** Wechsel per Link innerhalb der Seite: Adresse mit Anker setzen (Zurück-Taste funktioniert), dann springen. */
export function navigateTo(anchor: string) {
  if (window.location.hash !== `#${anchor}`) window.history.pushState(null, '', `#${anchor}`);
  jumpTo(anchor);
}

/**
 * Direktlinks (#m1 … #m6, #abschluss): nach dem ersten Rendern, nach dem Laden und bei Ankerwechsel
 * (Adresszeile, Zurück/Vor). Die Scroll-Wiederherstellung des Browsers ist bei Ankern ausgeschaltet (main.tsx).
 */
export function useDirectLink(anchors: string[]) {
  useEffect(() => {
    const known = [...anchors, CLOSING_ANCHOR];
    const current = () => decodeURIComponent(window.location.hash.slice(1));
    const go = (instant: boolean) => {
      const id = current();
      if (known.includes(id)) jumpTo(id, { instant });
    };
    go(true);
    const onLoad = () => go(true);
    const onHash = () => go(false);
    if (document.readyState !== 'complete') window.addEventListener('load', onLoad, { once: true });
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('load', onLoad);
      window.removeEventListener('hashchange', onHash);
    };
    // Anker ändern sich zur Laufzeit nicht.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Aktueller Abschnitt anhand der Scrollposition (für „Du bist hier“). */
export function useCurrentSection(anchors: string[]): string {
  const all = [...anchors, CLOSING_ANCHOR];
  const [current, setCurrent] = useState(all[0]);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = navOffset() + 48;
      let found = all[0];
      for (const id of all) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) found = id;
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setCurrent(atBottom ? CLOSING_ANCHOR : found);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return current;
}
