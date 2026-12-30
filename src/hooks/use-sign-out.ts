"use client";

import { useState } from "react";
import { toast } from "sonner";
import { getErrorMessage, unwrapAction, type ActionResult } from "@/lib/action-result";

/** Encerra a sessão e recarrega o navegador na entrada, o que descarta os dados em cache. */
export function useSignOut(signOut: () => Promise<ActionResult>, entryPath: string) {
  const [isPending, setIsPending] = useState(false);

  const handleSignOut = async () => {
    setIsPending(true);
    try {
      await unwrapAction(signOut());
      window.location.assign(entryPath);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setIsPending(false);
    }
  };

  return { isPending, handleSignOut };
}
