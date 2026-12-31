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

/** Dados comuns do detalhe. Não incluem nenhum contato (RN03). */
export type OccurrenceDetailData = OccurrenceListItem & {
  description: string;
  hasPhoto: boolean;
  authorName: string;
  /** Nulo enquanto o status nunca mudou. */
  statusChangedAt: string | null;
};

export type AuthorContact = {
  tower: string;
  apartment: string;
  email: string;
  phone: string;
};

/** Detalhe da equipe. `contact` é nulo quando a própria equipe abriu a ocorrência. */
export type StaffOccurrenceDetailData = OccurrenceDetailData & {
  /** Versão do status, para detectar mudança feita por outra pessoa. */
  statusVersion: number;
  contact: AuthorContact | null;
};

/** Comentário visto pelos dois públicos: do autor, só o nome (RN03, RN14). */
export type CommentData = {
  id: number;
  body: string;
  authorName: string;
  isStaff: boolean;
  /** Se quem está vendo é o autor. O identificador do autor nunca é enviado (RN24). */
  isOwn: boolean;
  createdAt: string;
};

/** Situação do status depois de uma mudança. */
export type StatusData = Pick<
  StaffOccurrenceDetailData,
  "status" | "statusVersion" | "statusChangedAt"
>;

/** Números dos cartões, só para a equipe (RN16). */
export type OccurrenceTotalsData = {
  total: number;
  /** Abertas e Em andamento. */
  inProgress: number;
  resolvedThisMonth: number;
};
