const AREA_CODE_LENGTH = 2;
const LAST_BLOCK_LENGTH = 4;

/** "11999998888" vira "(11) 99999-8888". */
export function formatPhone(digits: string): string {
  const areaCode = digits.slice(0, AREA_CODE_LENGTH);
  const first = digits.slice(AREA_CODE_LENGTH, -LAST_BLOCK_LENGTH);
  return `(${areaCode}) ${first}-${digits.slice(-LAST_BLOCK_LENGTH)}`;
}

/** Torre e apartamento, como "A / 101". */
export function formatUnit(tower: string, apartment: string): string {
  return `${tower} / ${apartment}`;
}

/** Código curto da ocorrência (RN15). */
export function formatOccurrenceCode(number: number): string {
  return `#OC-${number}`;
}

const TIME_ZONE = "America/Sao_Paulo";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: TIME_ZONE,
});

const timeFormatter = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: TIME_ZONE,
});

/** Data no horário de Brasília, como "24 out 2023". */
export function formatDate(value: string): string {
  const parts = dateFormatter.formatToParts(new Date(value));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value.replace(".", "") ?? "";
  return `${get("day")} ${get("month")} ${get("year")}`;
}

/** Data e hora no horário de Brasília, como "24 out 2023, 14:30". */
export function formatDateTime(value: string): string {
  return `${formatDate(value)}, ${timeFormatter.format(new Date(value))}`;
}
