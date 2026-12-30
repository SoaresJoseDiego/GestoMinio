"use client";

import { useState } from "react";

/**
 * Devolve o foco a quem abriu um diálogo montado sem `Trigger`.
 * Use em `onCloseAutoFocus`, dentro do componente que é montado junto com o diálogo.
 */
export function useReturnFocus() {
  const [opener] = useState(() =>
    typeof document === "undefined" ? null : document.activeElement,
  );

  return (event: Event) => {
    event.preventDefault();
    if (opener instanceof HTMLElement) opener.focus();
  };
}
