import { Component, type MouseEvent, type ReactNode } from 'react';
import { page } from '../content';
import type { Module } from '../content/schema';
import { D } from '../lib/text';
import { navigateTo } from '../lib/navigation';
import { Icon, type IconName } from './Icon';

const FORMAT_ICON: Record<Module['format'], IconName> = {
  text: 'read',
  'text-figure': 'read',
  'example-analysis': 'discover',
  reflection: 'reflect',
  'term-cards': 'cards',
};

export function Bridge({ id }: { id: string }) {
  return (
    <p className="bridge">
      <Icon name="bridge" />
      <D id={id} />
    </p>
  );
}

export function NextLink({ to }: { to: string }) {
  const go = (e: MouseEvent) => {
    e.preventDefault();
    navigateTo(to);
  };
  return (
    <a className="next-link" href={`#${to}`} onClick={go}>
      <D id={page.next} />
      <Icon name="next" />
    </a>
  );
}

export function ModuleFrame({
  module,
  number,
  total,
  next,
  children,
}: {
  module: Module;
  number: number;
  total: number;
  next: string;
  children: ReactNode;
}) {
  return (
    <article
      className={`module module-${module.format}`}
      id={module.anchor}
      aria-labelledby={`${module.anchor}-titel`}
      data-module={module.id}
      data-format={module.format}
    >
      <header className="module-head">
        <p className="module-type">
          <Icon name={FORMAT_ICON[module.format]} />
          <D id={module.typeLabel} />
          <D id={page.moduleCount} params={{ n: number, gesamt: total }} className="module-count" extra={{ 'aria-hidden': 'true' }} />
        </p>
        <D as="h2" id={module.title} idAttr={`${module.anchor}-titel`} tabIndex={-1} extra={{ 'data-jump-target': '' }} />
      </header>
      <div className="module-body">{children}</div>
      <footer className="module-foot">
        <NextLink to={next} />
      </footer>
    </article>
  );
}

/** Ersatzdarstellung für ein Modul mit fehlerhaften Daten oder einem Darstellungsfehler. */
export function ErrorCard({ anchor, number, next }: { anchor: string; number: number; next: string }) {
  return (
    <article className="module module-error" id={anchor} aria-labelledby={`${anchor}-titel`} data-module-error="">
      <header className="module-head">
        <D as="h2" id={page.errorTitle} params={{ n: number }} idAttr={`${anchor}-titel`} tabIndex={-1} extra={{ 'data-jump-target': '' }} />
      </header>
      <p className="error-text">
        <Icon name="alert" />
        <D id={page.errorText} />
      </p>
      <footer className="module-foot">
        <NextLink to={next} />
      </footer>
    </article>
  );
}

export class ModuleErrorBoundary extends Component<
  { anchor: string; number: number; next: string; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error('[Modul] Darstellungsfehler', this.props.anchor, error);
  }
  render() {
    return this.state.failed ? <ErrorCard anchor={this.props.anchor} number={this.props.number} next={this.props.next} /> : this.props.children;
  }
}
