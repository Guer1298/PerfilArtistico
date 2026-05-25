import dotenv from "dotenv";

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";
const defaultFrontendUrl = "http://localhost:5173";
const frontendUrl = process.env.FRONTEND_URL ?? defaultFrontendUrl;
const frontendUrls = Array.from(
  new Set(
    [frontendUrl, ...(process.env.FRONTEND_URLS ?? "").split(",")]
      .map((url) => url.trim())
      .filter(Boolean)
  )
);

export const config = {
  env: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: process.env.DATABASE_URL ?? "",
  jwtSecret:
    process.env.JWT_SECRET ??
    (isProduction ? "" : "perfilartistico-local-development-secret"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  frontendUrl,
  frontendUrls,
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME ?? "",
    apiKey: process.env.CLOUDINARY_API_KEY ?? "",
    apiSecret: process.env.CLOUDINARY_API_SECRET ?? ""
  }
};

if (isProduction && !config.jwtSecret) {
  throw new Error("JWT_SECRET is required in production");
}
