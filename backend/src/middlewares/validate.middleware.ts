import type { NextFunction, Request, Response } from "express";
import type { AnyZodObject, ZodError } from "zod";

type ValidationSchemas = {
  body?: AnyZodObject;
  params?: AnyZodObject;
  query?: AnyZodObject;
};

function applyParsedValue(req: Request, key: keyof ValidationSchemas, value: unknown) {
  Object.defineProperty(req, key, {
    value,
    writable: true,
    enumerable: true,
    configurable: true
  });
}

export function validate(schemas: ValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (schemas.body) {
        applyParsedValue(req, "body", schemas.body.parse(req.body));
      }
      if (schemas.params) {
        applyParsedValue(req, "params", schemas.params.parse(req.params));
      }
      if (schemas.query) {
        applyParsedValue(req, "query", schemas.query.parse(req.query));
      }
      next();
    } catch (error) {
      next(error as ZodError);
    }
  };
}
