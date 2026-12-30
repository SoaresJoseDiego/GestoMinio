import type { ReactNode } from "react";

type PageHeadingProps = {
  title: string;
  description: string;
  /** Botões à direita do título. */
  actions?: ReactNode;
};

/** Título com texto de apoio, igual em todas as telas do dashboard. */
export function PageHeading({ title, description, actions }: PageHeadingProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-headline-lg">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
