import { z } from "zod";

export const validateBody = (schema) => (req, res, next) => {
  try {
    req.validatedBody = schema.parse(req.body);
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: "Error de validación",
        details: error.issues.map((e) => e.message),
      });
    }
    next(error);
  }
};
