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
