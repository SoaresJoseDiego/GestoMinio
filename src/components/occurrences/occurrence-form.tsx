"use client";

import { useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { InfoIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { ActionError, getErrorMessage } from "@/lib/action-result";
import { formatOccurrenceCode } from "@/lib/formatters";
import { CATEGORY_LABELS, OCCURRENCE_CATEGORIES } from "@/lib/occurrences/constants";
import {
  occurrenceSchema,
  type OccurrenceData,
  type OccurrenceInput,
} from "@/lib/schemas/occurrence";
import { PhotoField } from "./photo-field";
import { useCreateOccurrence, type OccurrenceFormActions } from "./use-create-occurrence";

const FIELD_NAMES = ["title", "description", "category", "location"] as const;

type OccurrenceFormProps = {
  actions: OccurrenceFormActions;
  /** Aviso sobre quem verá a ocorrência. */
  visibilityNotice: string;
  /** Endereço da lista da área; o detalhe fica logo abaixo dele. */
  listPath: "/ocorrencias" | "/dashboard/ocorrencias";
};

/** Abertura de ocorrência, igual nas duas áreas. Em falha, mantém tudo o que foi preenchido. */
export function OccurrenceForm({ actions, visibilityNotice, listPath }: OccurrenceFormProps) {
  const router = useRouter();
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  // Um duplo clique chega antes de o botão ser desativado.
  const isSendingRef = useRef(false);
  const create = useCreateOccurrence(actions);
  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<OccurrenceInput, unknown, OccurrenceData>({
    resolver: zodResolver(occurrenceSchema),
    defaultValues: { title: "", description: "", category: "", location: "" },
  });

  const handlePhotoChange = (nextPhoto: File | null, error: string | null) => {
    setPhoto(nextPhoto);
    setPhotoError(error);
  };

  const handleCreate = handleSubmit((values) => {
    if (isSendingRef.current) return;
    isSendingRef.current = true;
    setMessage(null);
    setPhotoError(null);
    create.mutate(
      { values, photo },
      {
        onSuccess: ({ number }) => {
          // A tela continua viva em segundo plano; sem isto, voltaria preenchida.
          reset();
          handlePhotoChange(null, null);
          toast.success(`Ocorrência ${formatOccurrenceCode(number)} aberta.`);
          router.push(`${listPath}/${number}`);
        },
        onError: (error) => {
          const fieldErrors =
            error instanceof ActionError ? (error.failure.fieldErrors ?? {}) : {};
          for (const name of FIELD_NAMES) {
            if (fieldErrors[name]) setError(name, { message: fieldErrors[name] });
          }
          if (fieldErrors.photo) setPhotoError(fieldErrors.photo);
          setMessage(getErrorMessage(error));
        },
        onSettled: () => {
          isSendingRef.current = false;
        },
      },
    );
  });

  return (
    <Card>
      <CardContent>
        <form onSubmit={handleCreate} noValidate>
          <FieldGroup className="gap-5">
            <Alert role="note">
              <InfoIcon />
              <AlertDescription>{visibilityNotice}</AlertDescription>
            </Alert>
            <Field data-invalid={Boolean(errors.title)}>
              <FieldLabel htmlFor="occurrence-title">Título</FieldLabel>
              <Input
                id="occurrence-title"
                autoComplete="off"
                placeholder="Ex.: Vazamento no teto"
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? "occurrence-title-error" : undefined}
                {...register("title")}
              />
              <FieldError id="occurrence-title-error" errors={[errors.title]} />
            </Field>
            <Field data-invalid={Boolean(errors.description)}>
              <FieldLabel htmlFor="occurrence-description">Descrição</FieldLabel>
              <Textarea
                id="occurrence-description"
                rows={5}
                placeholder="Conte o que aconteceu e desde quando"
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errors.description ? "occurrence-description-error" : undefined}
                {...register("description")}
              />
              <FieldError id="occurrence-description-error" errors={[errors.description]} />
            </Field>
            <Field data-invalid={Boolean(errors.category)}>
              <FieldLabel htmlFor="occurrence-category">Categoria</FieldLabel>
              <Controller
                control={control}
                name="category"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      ref={field.ref}
                      id="occurrence-category"
                      className="w-full"
                      onBlur={field.onBlur}
                      aria-invalid={Boolean(errors.category)}
                      aria-describedby={errors.category ? "occurrence-category-error" : undefined}
                    >
                      <SelectValue placeholder="Escolha uma categoria" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      <SelectGroup>
                        {OCCURRENCE_CATEGORIES.map((category) => (
                          <SelectItem key={category} value={category}>
                            {CATEGORY_LABELS[category]}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError id="occurrence-category-error" errors={[errors.category]} />
            </Field>
            <Field data-invalid={Boolean(errors.location)}>
              <FieldLabel htmlFor="occurrence-location">Local</FieldLabel>
              <Input
                id="occurrence-location"
                autoComplete="off"
                placeholder="Ex.: Garagem, subsolo 2"
                aria-invalid={Boolean(errors.location)}
                aria-describedby={errors.location ? "occurrence-location-error" : undefined}
                {...register("location")}
              />
              <FieldError id="occurrence-location-error" errors={[errors.location]} />
            </Field>
            <PhotoField
              photo={photo}
              error={photoError}
              isDisabled={create.isPending}
              onChange={handlePhotoChange}
            />
            {message && (
              <Alert variant="destructive">
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" disabled={create.isPending}>
              {create.isPending && <Spinner data-icon="inline-start" />}
              Abrir ocorrência
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
