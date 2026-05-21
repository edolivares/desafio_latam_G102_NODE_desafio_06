import { Router } from "express";
import { usersService } from "../services/users.service.js";
import { registerSchema } from "../schemas/users.schema.js";
import { validateBody } from "../middlewares/validate.middleware.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/", validateBody(registerSchema), async (req, res) => {
  try {
    const user = await usersService.registerUser(req.validatedBody);
    res.status(201).json({
      message: "Usuario registrado con éxito",
      user,
    });
  } catch (error) {
    if (error.code) {
      return res.status(error.code).json({ message: error.message });
    }
    console.error("Error en POST /usuarios:", error.message);
    res.status(500).json({ message: "Error al registrar el usuario" });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const user = await usersService.getUserByEmail(req.userEmail);
    res.json([user]);
  } catch (error) {
    if (error.code) {
      return res.status(error.code).json({ message: error.message });
    }
    console.error("Error en GET /usuarios:", error.message);
    res.status(500).json({ message: "Error al obtener el usuario" });
  }
});

export default router;
