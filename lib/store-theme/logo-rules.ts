/** What may be uploaded as a logo. */
export const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const MAX_LOGO_BYTES = 5 * 1024 * 1024;

/** A message to show, or null when the file is fine. */
export function logoFileError(file: { type: string; size: number }): string | null {
  if (!LOGO_TYPES.includes(file.type)) return "Зөвхөн PNG, JPG, WebP зураг оруулна уу.";
  if (file.size > MAX_LOGO_BYTES) return "Зургийн хэмжээ 5 MB-аас их байна. Жижиг зураг сонгоно уу.";
  return null;
}
