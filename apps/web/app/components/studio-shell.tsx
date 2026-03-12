import React, { ReactNode } from "react";

interface StudioShellProps {
  eyebrow: string;
  title: string;
  description?: string;
  meta?: ReactNode;
  children: ReactNode;
}

export function StudioShell({ eyebrow, title, description, meta, children }: StudioShellProps) {
  return (
    <main className="studio-shell">
      <div className="studio-shell__halo studio-shell__halo--left" />
      <div className="studio-shell__halo studio-shell__halo--right" />
      <section className="studio-frame">
        <header className="studio-header">
          <div className="studio-header__copy">
            <span className="studio-eyebrow">{eyebrow}</span>
            <h1>{title}</h1>
            {description ? <p>{description}</p> : null}
          </div>
          {meta ? <div className="studio-header__meta">{meta}</div> : null}
        </header>
        <div className="studio-content">{children}</div>
      </section>
    </main>
  );
}
