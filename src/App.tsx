import { modules, page } from './content';
import { Closing, PageHeader, SectionNav, type NavItem } from './components/Page';
import { Bridge, ErrorCard, ModuleErrorBoundary, ModuleFrame } from './components/Frame';
import { Blocks } from './modules/Blocks';
import { D } from './lib/text';
import { CLOSING_ANCHOR, useCurrentSection, useDirectLink } from './lib/navigation';

/** Eine einzige, vertikal scrollbare Seite: Orientierungsebene + sechs Module untereinander. */
export function App() {
  const anchors = modules.map((m) => (m.ok ? m.module.anchor : m.anchor));
  useDirectLink(anchors);
  const current = useCurrentSection(anchors);
  const total = modules.length;

  const navItems: NavItem[] = modules.map((m, i) =>
    m.ok
      ? { anchor: m.module.anchor, number: i + 1, shortTitle: m.module.shortTitle }
      : { anchor: m.anchor, number: i + 1, shortTitle: page.errorTitle, shortParams: { n: i + 1 } },
  );

  return (
    <>
      <a className="skip-link" href="#inhalt">
        <D id={page.skipLink} />
      </a>
      <header className="site-head">
        <PageHeader />
      </header>
      <SectionNav items={navItems} current={current} />
      <main id="inhalt" tabIndex={-1}>
        {modules.map((m, i) => {
          const next = anchors[i + 1] ?? CLOSING_ANCHOR;
          if (!m.ok) {
            return (
              <div className="step" key={m.anchor}>
                <ErrorCard anchor={m.anchor} number={i + 1} next={next} />
              </div>
            );
          }
          const mod = m.module;
          return (
            <div className="step" key={mod.anchor}>
              <Bridge id={mod.bridge} />
              <ModuleErrorBoundary anchor={mod.anchor} number={i + 1} next={next}>
                <ModuleFrame module={mod} number={i + 1} total={total} next={next}>
                  <Blocks blocks={mod.blocks} moduleAnchor={mod.anchor} />
                </ModuleFrame>
              </ModuleErrorBoundary>
            </div>
          );
        })}
        <Closing />
      </main>
    </>
  );
}
