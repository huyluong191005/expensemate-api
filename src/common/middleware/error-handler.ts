import { Prisma } from "@prisma/client";
import type { ErrorRequestHandler } from "express";

import { HttpError } from "../errors/http-error";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof HttpError) {
    if (error.code === "VALIDATION_ERROR") {
      return res.status(error.statusCode).json({
        message: error.message,
        errors: error.errors ?? []
      });
    }

    return res.status(error.statusCode).json({
      message: error.message,
      code: error.code,
      errors: error.errors
    });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return res.status(409).json({ message: "Resource already exists", code: "CONFLICT" });
    }

    if (error.code === "P2025") {
      return res.status(404).json({ message: "Resource not found", code: "NOT_FOUND" });
    }

    if (error.code === "P2003") {
      return res.status(409).json({
        message: "Resource is still referenced by other records",
        code: "CONFLICT"
      });
    }
  }

  return res.status(500).json({
    message: "Internal server error",
    code: "INTERNAL_SERVER_ERROR"
  });
};
