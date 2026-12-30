"use client";

import { LinkIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

/** Copia o link de entrada, que é o mesmo para todos os moradores (S6). */
export function CopyAccessLinkButton() {
  const handleCopy = async () => {
    const link = `${window.location.origin}/`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link de acesso copiado.");
    } catch {
      toast.error(`Não foi possível copiar. O link é ${link}`);
    }
  };

  return (
    <Button variant="outline" onClick={handleCopy}>
      <LinkIcon data-icon="inline-start" />
      Copiar link de acesso
    </Button>
  );
}
