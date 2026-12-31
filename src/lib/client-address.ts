const SHARED_ADDRESS = "compartilhado";

/**
 * Endereço do visitante, lido só do cabeçalho que a hospedagem garante sobrescrever.
 * Em uma lista, vale o último item, acrescentado pelo proxy mais próximo; os anteriores podem ser forjados.
 * Sem o endereço, a produção recusa a entrada: com um limite comum, 10 erros de uma pessoa
 * bloqueariam todas. Em desenvolvimento, todos dividem o mesmo limite.
 */
export function getClientAddress(headers: Headers, trustedHeader: string | undefined): string {
  const address = trustedHeader && headers.get(trustedHeader)?.split(",").at(-1)?.trim();
  if (address) return address;
  if (process.env.NODE_ENV === "production") {
    throw new Error("IP do visitante ausente. Confira a variável CLIENT_IP_HEADER.");
  }
  return SHARED_ADDRESS;
}
