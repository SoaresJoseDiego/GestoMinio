"use client";

import { useState } from "react";
import { ImageOffIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useResetOnHide } from "@/hooks/use-reset-on-hide";

/** Foto da ocorrência, ampliável. Uma falha não afeta o restante da tela. */
export function OccurrencePhoto({ src, alt }: { src: string; alt: string }) {
  const [hasFailed, setHasFailed] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  useResetOnHide(() => setIsOpen(false));

  // A imagem pode falhar antes de o React assumir a página, e aí `onError` não dispara.
  const checkEarlyFailure = (image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth === 0) setHasFailed(true);
  };

  if (hasFailed) {
    return (
      <Alert>
        <ImageOffIcon />
        <AlertDescription>Não foi possível carregar a foto.</AlertDescription>
      </Alert>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        aria-label="Ampliar foto"
        className="w-fit cursor-zoom-in rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {/* A rota confere a sessão a cada pedido; next/image guardaria uma cópia pública. */}
        <img
          ref={checkEarlyFailure}
          src={src}
          alt={alt}
          onError={() => setHasFailed(true)}
          className="max-h-96 max-w-full rounded-md border bg-muted object-contain"
        />
      </DialogTrigger>
      <DialogContent className="w-fit sm:max-w-[calc(100%-2rem)]">
        <DialogTitle className="pr-8">Foto da ocorrência</DialogTitle>
        <DialogDescription className="sr-only">{alt}</DialogDescription>
        <img
          src={src}
          alt={alt}
          className="max-h-[calc(100dvh-9rem)] max-w-full rounded-md object-contain"
        />
      </DialogContent>
    </Dialog>
  );
}
