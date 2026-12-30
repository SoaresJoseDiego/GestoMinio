"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ImagePlusIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { getPhotoProblem, PHOTO_MIME_TYPES } from "@/lib/occurrences/photo-rules";

type PhotoFieldProps = {
  photo: File | null;
  error: string | null;
  isDisabled: boolean;
  onChange: (photo: File | null, error: string | null) => void;
};

/** Foto opcional, da câmera ou da galeria, com prévia, troca e remoção. */
export function PhotoField({ photo, error, isDisabled, onChange }: PhotoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Permite escolher o mesmo arquivo de novo depois de remover.
    event.target.value = "";
    if (!file) return;
    const problem = getPhotoProblem(file);
    onChange(problem ? null : file, problem);
  };

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor="occurrence-photo">Foto (opcional)</FieldLabel>
      {photo && <PhotoPreview key={`${photo.name}-${photo.lastModified}`} photo={photo} />}
      <input
        ref={inputRef}
        id="occurrence-photo"
        type="file"
        accept={PHOTO_MIME_TYPES.join(",")}
        className="sr-only"
        tabIndex={-1}
        disabled={isDisabled}
        aria-describedby={error ? "occurrence-photo-error" : "occurrence-photo-help"}
        onChange={handleSelect}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isDisabled}
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlusIcon data-icon="inline-start" />
          {photo ? "Trocar foto" : "Adicionar foto"}
        </Button>
        {photo && (
          <Button
            type="button"
            variant="ghost"
            disabled={isDisabled}
            onClick={() => onChange(null, null)}
          >
            <Trash2Icon data-icon="inline-start" />
            Remover foto
          </Button>
        )}
      </div>
      <FieldDescription id="occurrence-photo-help">JPG, PNG ou WebP, de até 5 MB.</FieldDescription>
      <FieldError id="occurrence-photo-error">{error}</FieldError>
    </Field>
  );
}

function PhotoPreview({ photo }: { photo: File }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(photo);
    // A URL depende do navegador e precisa ser liberada
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [photo]);

  if (!url) return null;
  return (
    // Arquivo local, ainda não enviado: next/image não se aplica.
    <img
      src={url}
      alt="Prévia da foto escolhida"
      className="max-h-64 rounded-md border bg-muted object-contain"
    />
  );
}
