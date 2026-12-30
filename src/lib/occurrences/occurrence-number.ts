const NUMBER_PATTERN = /^[1-9]\d{0,14}$/;

/** Número da ocorrência no endereço, ou nulo se não for um código possível. */
export function parseOccurrenceNumber(value: string): number | null {
  return NUMBER_PATTERN.test(value) ? Number(value) : null;
}
