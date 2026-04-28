import type { NextFunction, Request, Response } from "express";
import { z, type AnyZodObject, type ZodError } from "zod";

import { HttpError } from "../errors/http-error";

type ValidationSchema = {
  body?: AnyZodObject;
  params?: AnyZodObject;
  query?: AnyZodObject;
};

const formatZodError = (error: ZodError) =>
  error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message
  }));

export const validate =
  (schema: ValidationSchema) => (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (schema.body) {
        req.body = schema.body.parse(req.body);
      }

      if (schema.params) {
        req.params = schema.params.parse(req.params);
      }

      if (schema.query) {
        req.query = schema.query.parse(req.query);
      }

      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new HttpError(400, "Validation failed", "VALIDATION_ERROR", formatZodError(error)));
      }

      return next(error);
    }
  };
