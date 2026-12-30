const SHARED_ADDRESS = "compartilhado";

/**
 * Endereço do visitante, lido só do cabeçalho que a hospedagem garante sobrescrever.
 * Em uma lista, vale o último item, acrescentado pelo proxy mais próximo; os anteriores podem ser forjados.
 * Sem configuração, todos dividem o mesmo limite: mais restrito, mas impossível de burlar.
 */
export function getClientAddress(headers: Headers, trustedHeader: string | undefined): string {
  if (!trustedHeader) return SHARED_ADDRESS;
  return headers.get(trustedHeader)?.split(",").at(-1)?.trim() || SHARED_ADDRESS;
}
