import { z } from "zod";

export const registerSchema = z.object({
  email: z
    .string({ message: "El email es obligatorio" })
    .min(1, "El email es obligatorio")
    .email("El formato del email no es válido")
    .max(50, "El email no puede superar 50 caracteres"),
  password: z
    .string({ message: "La contraseña es obligatoria" })
    .min(1, "La contraseña es obligatoria")
    .max(60, "La contraseña no puede superar 60 caracteres"),
  rol: z
    .string({ message: "El rol es obligatorio" })
    .min(1, "El rol es obligatorio")
    .max(25, "El rol no puede superar 25 caracteres")
    .refine((val) => val !== "Seleccione un rol", "Debe seleccionar un rol válido"),
  lenguage: z
    .string({ message: "El lenguaje es obligatorio" })
    .min(1, "El lenguaje es obligatorio")
    .max(20, "El lenguaje no puede superar 20 caracteres")
    .refine(
      (val) => val !== "Seleccione un Lenguage",
      "Debe seleccionar un lenguaje válido"
    ),
});

export const loginSchema = z.object({
  email: z
    .string({ message: "El email es obligatorio" })
    .min(1, "El email es obligatorio")
    .email("El formato del email no es válido"),
  password: z
    .string({ message: "La contraseña es obligatoria" })
    .min(1, "La contraseña es obligatoria"),
});
