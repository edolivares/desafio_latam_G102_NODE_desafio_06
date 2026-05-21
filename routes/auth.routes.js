import { Router } from "express";
import { usersService } from "../services/users.service.js";
import { loginSchema } from "../schemas/users.schema.js";
import { credentialsMiddleware } from "../middlewares/credentials.middleware.js";
import { validateBody } from "../middlewares/validate.middleware.js";

const router = Router();

router.post(
  "/",
  credentialsMiddleware,
  validateBody(loginSchema),
  async (req, res) => {
    try {
      const { email, password } = req.validatedBody;
      const { token } = await usersService.login(email, password);
      res.json({ token });
    } catch (error) {
      if (error.code) {
        return res.status(error.code).json({ message: error.message });
      }
      console.error("Error en POST /login:", error.message);
      res.status(500).json({ message: "Error al iniciar sesión" });
    }
  }
);

export default router;
