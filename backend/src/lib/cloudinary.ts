import { v2 as cloudinary } from "cloudinary";
import { config } from "../config";
import { AppError } from "../utils/AppError";

cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret
});

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    config.cloudinary.cloudName &&
    config.cloudinary.apiKey &&
    config.cloudinary.apiSecret
  );
}

export async function uploadToCloudinary(input: {
  file: string;
  folder?: string;
  resourceType?: "image" | "video" | "raw" | "auto";
}) {
  if (!isCloudinaryConfigured()) {
    const msg =
      config.env === "production"
        ? "Cloudinary no esta configurado"
        : "Cloudinary no esta configurado. Agrega CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET en .env para habilitar subida de archivos en desarrollo.";
    throw new AppError(msg, 503);
  }

  return cloudinary.uploader.upload(input.file, {
    folder: input.folder ?? "perfilartistico",
    resource_type: input.resourceType ?? "auto"
  });
}
