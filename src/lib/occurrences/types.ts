import type { OccurrenceCategory, OccurrenceStatus } from "./constants";

/** Dados da lista da equipe. O autor aparece só no detalhe. */
export type OccurrenceListItem = {
  number: number;
  title: string;
  category: OccurrenceCategory;
  location: string;
  status: OccurrenceStatus;
  createdAt: string;
};

/** Dados da lista do morador: do autor, só o nome (RN03). */
export type ResidentOccurrenceListItem = OccurrenceListItem & { authorName: string };
