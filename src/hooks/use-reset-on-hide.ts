"use client";

import { useEffectEvent, useLayoutEffect } from "react";

/** O Next mantém telas anteriores vivas; isto fecha diálogos quando a tela é escondida. */
export function useResetOnHide(reset: () => void) {
  const handleHide = useEffectEvent(reset);
  useLayoutEffect(() => () => handleHide(), []);
}
