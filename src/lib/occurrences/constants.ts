import {
  BrushCleaningIcon,
  CircleEllipsisIcon,
  ShieldAlertIcon,
  TreesIcon,
  Volume2Icon,
  WrenchIcon,
  type LucideIcon,
} from "lucide-react";

/** Valores gravados no banco, na ordem em que aparecem nos filtros. */
export const OCCURRENCE_STATUSES = [
  "aberta",
  "em_andamento",
  "resolvida",
  "cancelada",
] as const;

export type OccurrenceStatus = (typeof OCCURRENCE_STATUSES)[number];

export const STATUS_LABELS: Record<OccurrenceStatus, string> = {
  aberta: "Aberta",
  em_andamento: "Em andamento",
  resolvida: "Resolvida",
  cancelada: "Cancelada",
};

/** Ocorrência encerrada: aceita comentários, mas não a exclusão deles (RN13, RN19). */
export const isClosedStatus = (status: OccurrenceStatus) =>
  status === "resolvida" || status === "cancelada";

/** Valores gravados no banco, na ordem em que aparecem nos filtros. */
export const OCCURRENCE_CATEGORIES = [
  "manutencao",
  "limpeza",
  "seguranca",
  "barulho",
  "area_comum",
  "outros",
] as const;

export type OccurrenceCategory = (typeof OCCURRENCE_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<OccurrenceCategory, string> = {
  manutencao: "Manutenção",
  limpeza: "Limpeza",
  seguranca: "Segurança",
  barulho: "Barulho",
  area_comum: "Área comum",
  outros: "Outros",
};

export const CATEGORY_ICONS: Record<OccurrenceCategory, LucideIcon> = {
  manutencao: WrenchIcon,
  limpeza: BrushCleaningIcon,
  seguranca: ShieldAlertIcon,
  barulho: Volume2Icon,
  area_comum: TreesIcon,
  outros: CircleEllipsisIcon,
};

/** Bucket privado do Supabase Storage com as fotos. */
export const PHOTO_BUCKET = "ocorrencias";
