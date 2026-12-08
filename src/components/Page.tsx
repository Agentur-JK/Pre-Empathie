import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { page } from '../content';
import { D, label } from '../lib/text';
import { CLOSING_ANCHOR, navigateTo } from '../lib/navigation';
import { Icon } from './Icon';

export function PageHeader() {
  return (
    <div className="page-head" id="top">
      <div className="page-head-main">
        <D as="p" id={page.context} className="page-context" />
        <D as="h1" id={page.heading} idAttr="seitentitel" tabIndex={-1} />
        <D as="p" id={page.subtitle} className="page-subtitle" />
        <p className="page-duration">
          <Icon name="clock" />
          <D id={page.duration} />
        </p>
      </div>
      <div className="page-head-goals">
        <D as="p" id={page.goalsIntro} className="goals-intro" />
        <ul className="goals">
          {page.goals.map((g) => (
            <D key={g} as="li" id={g} />
          ))}
        </ul>
        <p className="page-privacy">
          <Icon name="lock" />
          <D id={page.privacy} />
        </p>
      </div>
    </div>
  );
}

export type NavItem = { anchor: string; number: number; shortTitle: string; shortParams?: Record<string, number> };

/** Abschnittsnavigation: ab 1080 px als Leiste, darunter als Aufklapp-Liste mit „Du bist hier“. */
export function SectionNav({ items, current }: { items: NavItem[]; current: string }) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const currentItem = items.find((i) => i.anchor === current);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  const go = (e: MouseEvent, anchor: string) => {
    e.preventDefault();
    setOpen(false); // erst schließen, dann springen – sonst verschiebt die Liste das Ziel
    window.requestAnimationFrame(() => navigateTo(anchor));
  };

  return (
    <nav className="section-nav" ref={navRef} {...label(page.navLabel)}>
      <div className="section-nav-inner">
        <button
          type="button"
          className="nav-toggle"
          ref={toggleRef}
          aria-expanded={open}
          aria-controls="abschnitte-liste"
          onClick={() => setOpen((o) => !o)}
        >
          <D id={page.navCurrent} className="nav-toggle-prefix" />{' '}
          {currentItem ? (
            <>
              {currentItem.number} · <D id={currentItem.shortTitle} params={currentItem.shortParams} />
            </>
          ) : (
            <D id={page.closing.heading} />
          )}
          <Icon name="next" className="nav-toggle-icon" />
        </button>
        <ol id="abschnitte-liste" className={open ? 'nav-list is-open' : 'nav-list'}>
          {items.map((item) => (
            <li key={item.anchor}>
              <a
                href={`#${item.anchor}`}
                aria-current={current === item.anchor ? 'location' : undefined}
                onClick={(e) => go(e, item.anchor)}
              >
                <span className="nav-number">{item.number}</span> <D id={item.shortTitle} params={item.shortParams} />
              </a>
            </li>
          ))}
          <li>
            <a
              href={`#${CLOSING_ANCHOR}`}
              aria-current={current === CLOSING_ANCHOR ? 'location' : undefined}
              onClick={(e) => go(e, CLOSING_ANCHOR)}
            >
              <D id={page.closing.heading} />
            </a>
          </li>
        </ol>
      </div>
    </nav>
  );
}

export function Closing() {
  const toTop = (e: MouseEvent) => {
    e.preventDefault();
    window.history.pushState(null, '', window.location.pathname + window.location.search);
    window.scrollTo({ top: 0, behavior: 'auto' });
    document.getElementById('seitentitel')?.focus({ preventScroll: true });
  };
  return (
    <section className="closing" id={CLOSING_ANCHOR} aria-labelledby="abschluss-titel">
      <D as="h2" id={page.closing.heading} idAttr="abschluss-titel" tabIndex={-1} extra={{ 'data-jump-target': '' }} />
      <D as="p" id={page.closing.summary} className="closing-summary" />
      <p className="to-top">
        <a href="#top" onClick={toTop}>
          <Icon name="top" />
          <D id={page.closing.toTop} />
        </a>
      </p>
    </section>
  );
}
