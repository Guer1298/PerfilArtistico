import { MediaType } from "@prisma/client";
import { z } from "zod";

// ── Tipos de MIME permitidos ───────────────────────────────────────────
// Lista explícita de tipos de archivo que la plataforma acepta.
// Se valida solo cuando `file` es una data URI; URLs externas y base64
// sin prefijo pasan por Cloudinary que aplica su propia validación.
const ALLOWED_MIME_TYPES = [
  // Imágenes
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/svg+xml",
  "image/bmp",
  // Video
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-msvideo",
  // Audio
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/ogg",
  "audio/aac",
  "audio/flac",
  // Documento
  "application/pdf"
] as const;

type AllowedMime = (typeof ALLOWED_MIME_TYPES)[number];

/** Tamaño máximo permitido para contenido base64: 20 MB */
const MAX_BASE64_BYTES = 20 * 1024 * 1024;

/**
 * Valida que el campo `file` tenga un formato aceptable:
 *
 * 1. URL externa (https:// o http://) — se confía en Cloudinary para validar.
 * 2. Data URI  (data:<mime>;base64,<datos>) — se valida MIME y tamaño estimado.
 * 3. Base64 puro — se acepta como fallback; Cloudinary reportará error si no es válido.
 *
 * No se implementa multipart porque el contrato actual usa strings.
 * Para subidas directas desde el navegador se recomienda upload firmado a Cloudinary.
 */
function isValidFileString(val: string): boolean {
  // 1. URL externa válida
  if (/^https?:\/\/.{4,}/.test(val)) {
    return true;
  }

  // 2. Data URI
  if (val.startsWith("data:")) {
    const match = val.match(/^data:([^;]+);base64,(.+)$/s);
    if (!match) return false;

    const mime = match[1].toLowerCase() as AllowedMime;
    const base64Data = match[2];

    // Validar MIME contra whitelist
    if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(mime)) return false;

    // Estimar tamaño decodificado (base64 usa ~4/3 del tamaño real)
    const estimatedBytes = (base64Data.length * 3) / 4;
    if (estimatedBytes > MAX_BASE64_BYTES) return false;

    return true;
  }

  // 3. Base64 puro (sin prefijo data:)
  // Debe tener al menos 8 caracteres y solo contener caracteres base64 válidos.
  return val.length >= 8 && /^[A-Za-z0-9+/]+=*$/.test(val);
}

function getMimeErrorMessage(): string {
  return (
    "El campo file debe ser una URL válida (https://...), " +
    "una data URI con MIME permitido (data:image/jpeg;base64,...) " +
    "o un string base64 válido. " +
    `Tipos permitidos: ${ALLOWED_MIME_TYPES.join(", ")}. ` +
    `Tamaño máximo para data URI: ${MAX_BASE64_BYTES / 1024 / 1024}MB.`
  );
}

export const uploadMediaSchema = z.object({
  file: z
    .string()
    .min(8, "El campo file es requerido y debe tener al menos 8 caracteres")
    .refine(isValidFileString, { message: getMimeErrorMessage() }),

  resourceType: z
    .enum(["image", "video", "raw", "auto"])
    .default("auto"),

  mediaType: z.nativeEnum(MediaType),

  altText: z.string().max(180).optional().nullable(),

  artistProfileId: z.string().optional().nullable(),
  portfolioItemId: z.string().optional().nullable(),
  eventId: z.string().optional().nullable(),
  campaignId: z.string().optional().nullable(),
  opportunityId: z.string().optional().nullable(),
  articleId: z.string().optional().nullable()
});

export const mediaIdParamsSchema = z.object({ id: z.string().min(1) });

export type UploadMediaInput = z.infer<typeof uploadMediaSchema>;
