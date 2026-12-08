import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';

// Direktlink mit Anker: Der Browser soll beim Neuladen nicht die alte Scrollposition wiederherstellen,
// sondern die Seite springt nach dem ersten Rendern selbst zum Modul (useDirectLink).
if (window.location.hash && 'scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
