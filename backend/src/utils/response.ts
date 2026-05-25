import type { Response } from "express";

export function successResponse<T>(
  res: Response,
  message: string,
  data: T,
  statusCode = 200
) {
  return res.status(statusCode).json({
    ok: true,
    message,
    data
  });
}

export function errorResponse(
  res: Response,
  message: string,
  errors?: unknown,
  statusCode = 500
) {
  const payload: { ok: false; message: string; errors?: unknown } = {
    ok: false,
    message
  };

  if (errors !== undefined) {
    payload.errors = errors;
  }

  return res.status(statusCode).json(payload);
}
