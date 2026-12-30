export const PHOTO_MAX_SIZE_IN_BYTES = 5 * 1024 * 1024;

export const PHOTO_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Confere a foto antes do envio. O servidor confere o conteúdo depois. */
export function getPhotoProblem(file: { type: string; size: number }): string | null {
  if (!PHOTO_MIME_TYPES.includes(file.type)) {
    return "Formato não aceito. Escolha uma foto em JPG, PNG ou WebP.";
  }
  if (file.size > PHOTO_MAX_SIZE_IN_BYTES) return "A foto passa do limite de 5 MB. Escolha outra.";
  return null;
}
