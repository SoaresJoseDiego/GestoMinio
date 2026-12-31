"use client";

import { useState, type RefObject } from "react";

/**
 * Devolve o foco a quem abriu um diálogo montado sem `Trigger`.
 * Use em `onCloseAutoFocus`, dentro do componente que é montado junto com o diálogo.
 * Se quem abriu não existir mais, o foco vai para `fallbackRef`, quando informado.
 */
export function useReturnFocus(fallbackRef?: RefObject<HTMLElement | null>) {
  const [opener] = useState(() =>
    typeof document === "undefined" ? null : document.activeElement,
  );

  return (event: Event) => {
    event.preventDefault();
    if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    else fallbackRef?.current?.focus();
  };
}
