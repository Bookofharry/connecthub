import { ZodError } from "zod";
import { ApiError } from "../utils/ApiError.js";

export function errorHandler(error, request, response, next) {
  if (error.name === "MulterError") {
    return response.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "File size must be 5MB or less"
            : "File upload failed",
        details: {
          field: error.field,
          code: error.code
        }
      }
    });
  }

  if (error instanceof ZodError) {
    return response.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed",
        details: error.flatten()
      }
    });
  }

  if (error instanceof ApiError) {
    return response.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
        details: error.details
      }
    });
  }

  if (error.code === 11000) {
    return response.status(409).json({
      error: {
        code: "CONFLICT",
        message: "A record with that value already exists",
        details: error.keyValue
      }
    });
  }

  console.error(error);

  return response.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "Something went wrong",
      details: {}
    }
  });
}
