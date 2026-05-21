import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app.js";
import { config } from "../lib/config.js";
import { usersService } from "../services/users.service.js";

vi.mock("../services/users.service.js", () => ({
  usersService: {
    registerUser: vi.fn(),
    login: vi.fn(),
    getUserByEmail: vi.fn(),
  },
}));

const mockUser = {
  id: 1,
  email: "dev@softjobs.com",
  rol: "Full Stack Developer",
  lenguage: "JavaScript",
};

const registerPayload = {
  email: "nuevo@softjobs.com",
  password: "123456",
  rol: "Backend Developer",
  lenguage: "Python",
};

describe("Soft Jobs API - tests with mocks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("POST /usuarios", () => {
    it("should register a user and return 201", async () => {
      usersService.registerUser.mockResolvedValue(mockUser);

      const response = await request(app)
        .post("/usuarios")
        .send(registerPayload);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty("message", "Usuario registrado con éxito");
      expect(response.body.user).toEqual(mockUser);
      expect(usersService.registerUser).toHaveBeenCalledWith(registerPayload);
    });

    it("should return 400 when required fields are missing", async () => {
      const response = await request(app)
        .post("/usuarios")
        .send({ email: "test@test.com" });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("message", "Error de validación");
      expect(response.body.details.length).toBeGreaterThan(0);
    });

    it("should return 400 when email format is invalid", async () => {
      const response = await request(app)
        .post("/usuarios")
        .send({ ...registerPayload, email: "invalid-email" });

      expect(response.status).toBe(400);
      expect(response.body.details[0]).toContain("email");
    });

    it("should return 409 when email already exists", async () => {
      usersService.registerUser.mockRejectedValue({
        code: 409,
        message: "El email ya está registrado",
      });

      const response = await request(app)
        .post("/usuarios")
        .send(registerPayload);

      expect(response.status).toBe(409);
      expect(response.body.message).toBe("El email ya está registrado");
    });
  });

  describe("POST /login", () => {
    it("should return 200 and a JWT token", async () => {
      usersService.login.mockResolvedValue({ token: "token.jwt.mock" });

      const response = await request(app)
        .post("/login")
        .send({ email: "dev@softjobs.com", password: "123456" });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ token: "token.jwt.mock" });
      expect(usersService.login).toHaveBeenCalledWith("dev@softjobs.com", "123456");
    });

    it("should return 400 when credentials are missing", async () => {
      const response = await request(app).post("/login").send({ email: "dev@softjobs.com" });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe("Email y password son obligatorios");
    });

    it("should return 401 when credentials are incorrect", async () => {
      usersService.login.mockRejectedValue({
        code: 401,
        message: "Email o contraseña incorrecta",
      });

      const response = await request(app)
        .post("/login")
        .send({ email: "dev@softjobs.com", password: "wrong" });

      expect(response.status).toBe(401);
      expect(response.body.message).toBe("Email o contraseña incorrecta");
    });

    it("should return 400 when email format is invalid", async () => {
      const response = await request(app)
        .post("/login")
        .send({ email: "not-an-email", password: "123456" });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe("Error de validación");
    });
  });

  describe("GET /usuarios", () => {
    it("should return 200 and the authenticated user in an array", async () => {
      usersService.getUserByEmail.mockResolvedValue(mockUser);
      const token = jwt.sign({ email: mockUser.email }, config.jwt.secret);

      const response = await request(app)
        .get("/usuarios")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual([mockUser]);
      expect(usersService.getUserByEmail).toHaveBeenCalledWith(mockUser.email);
    });

    it("should return 401 when token is not provided", async () => {
      const response = await request(app).get("/usuarios");

      expect(response.status).toBe(401);
      expect(response.body.message).toBe("Token no proporcionado");
    });

    it("should return 401 when token is invalid", async () => {
      const response = await request(app)
        .get("/usuarios")
        .set("Authorization", "Bearer invalid-token");

      expect(response.status).toBe(401);
      expect(response.body.message).toBe("Token inválido");
    });

    it("should return 404 when user from token does not exist", async () => {
      usersService.getUserByEmail.mockRejectedValue({
        code: 404,
        message: "Usuario no encontrado",
      });
      const token = jwt.sign({ email: "missing@softjobs.com" }, config.jwt.secret);

      const response = await request(app)
        .get("/usuarios")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Usuario no encontrado");
    });
  });

  describe("catch-all route - 404", () => {
    it("should return 404 for unknown routes", async () => {
      const response = await request(app).get("/unknown-route");

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Esta ruta no existe");
    });
  });
});
