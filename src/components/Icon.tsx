/** Eigene, schlichte Icons (keine Icon-Bibliothek, keine Ressourcen aus dem Netz). Immer dekorativ. */
const paths: Record<string, string> = {
  read: 'M4 5.5C6.5 4 9.5 4 12 5.5v13c-2.5-1.5-5.5-1.5-8 0zM20 5.5C17.5 4 14.5 4 12 5.5v13c2.5-1.5 5.5-1.5 8 0z',
  discover: 'M11 4a7 7 0 1 0 4.9 12l4.1 4.1M11 7.5a3.5 3.5 0 0 1 3.5 3.5',
  reflect:
    'M7 17.5a4.5 4.5 0 0 1-.6-8.96A5.5 5.5 0 0 1 17 8a4 4 0 0 1 .5 7.97V16H7.5M8 20.5h.01M5 22h.01',
  cards: 'M7 4h10a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM9 8h6M9 11h6M3 7v12a2 2 0 0 0 2 2h9',
  bridge: 'M4 12h14M13 6l6 6-6 6',
  hand: 'M9 11V5a1.5 1.5 0 0 1 3 0v5M12 10V4a1.5 1.5 0 0 1 3 0v6M15 10V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-5.2-3L4 13.5a1.5 1.5 0 0 1 2.6-1.5L9 15',
  remember: 'M7 3h10v18l-5-4-5 4z',
  tip: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  alert: 'M12 3l9.5 17h-19zM12 10v4.5M12 17.5h.01',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2',
  lock: 'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11',
  copy: 'M9 9h11v12H9zM15 9V4H4v12h5',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',
  flip: 'M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4',
  next: 'M12 5v14M6 13l6 6 6-6',
  top: 'M12 19V5M6 11l6-6 6 6',
  /* Filmstreifen ohne Abspieldreieck (VID-1-Platzhalter): Bildfeld mit Perforation */
  film: 'M4 4h16v16H4zM8 4v16M16 4v16M4 8h4M4 12h4M4 16h4M16 8h4M16 12h4M16 16h4',
  figure: 'M4 5h16v14H4zM8 15l3-3 2 2 3-4 3 5',
};

export type IconName = keyof typeof paths;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      className={className ? `icon ${className}` : 'icon'}
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      focusable="false"
    >
      <path d={paths[name]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
