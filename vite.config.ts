import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const unit = JSON.parse(readFileSync(resolve(__dirname, 'src/content/unit.json'), 'utf8')) as {
  texts: Record<string, string>;
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Titel und Seitenbeschreibung kommen aus dem Inhalt (E-01, E-02). */
function pageMetaFromContent(): Plugin {
  return {
    name: 'page-meta-from-content',
    transformIndexHtml: (html) =>
      html.replace(/%(E-\d{2,3})%/g, (_m, id: string) => {
        const text = unit.texts[id];
        if (text === undefined) throw new Error(`[Inhalt] ${id} fehlt in unit.json`);
        return escapeHtml(text);
      }),
  };
}

/** Strenge Content-Security-Policy im Build: keine Verbindungen nach außen, nur eigene Ressourcen. */
function cspForBuild(): Plugin {
  const csp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    "media-src 'self'",
    "connect-src 'none'",
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
    "frame-src 'none'",
    "worker-src 'none'",
  ].join('; ');
  return {
    name: 'csp-for-build',
    apply: 'build',
    transformIndexHtml: (html) =>
      html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`,
      ),
  };
}

// Prototyp: keine externen Ressourcen, relative Pfade, alles in einem Bundle (kein Nachladen).
export default defineConfig({
  base: './',
  plugins: [react(), pageMetaFromContent(), cspForBuild()],
  build: { outDir: 'dist', sourcemap: false, assetsInlineLimit: 0 },
});
