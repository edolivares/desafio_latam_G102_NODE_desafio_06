import jwt from "jsonwebtoken";
import { config } from "../lib/config.js";

export const authMiddleware = (req, res, next) => {
  try {
    const authorization = req.header("Authorization");

    if (!authorization) {
      return res.status(401).json({ message: "Token no proporcionado" });
    }

    const token = authorization.split("Bearer ")[1];

    if (!token) {
      return res.status(401).json({ message: "Formato de token inválido" });
    }

    jwt.verify(token, config.jwt.secret);
    const { email } = jwt.decode(token);

    if (!email) {
      return res.status(401).json({ message: "Token inválido" });
    }

    req.userEmail = email;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expirado" });
    }
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Token inválido" });
    }
    console.error("Error en authMiddleware:", error.message);
    res.status(500).json({ message: "Error al validar el token" });
  }
};
