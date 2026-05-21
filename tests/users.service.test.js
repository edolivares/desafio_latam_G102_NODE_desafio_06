import { describe, it, expect, vi, beforeEach } from "vitest";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { usersService } from "../services/users.service.js";
import { pool } from "../lib/database.js";
import { config } from "../lib/config.js";

vi.mock("../lib/database.js", () => ({
  pool: {
    query: vi.fn(),
  },
}));

describe("Users Service - business logic and SQL", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("registerUser", () => {
    it("should hash the password and insert the user into the database", async () => {
      const insertedUser = {
        id: 1,
        email: "nuevo@softjobs.com",
        rol: "Backend Developer",
        lenguage: "Python",
      };

      pool.query.mockResolvedValue({ rows: [insertedUser] });

      const result = await usersService.registerUser({
        email: "nuevo@softjobs.com",
        password: "123456",
        rol: "Backend Developer",
        lenguage: "Python",
      });

      expect(pool.query).toHaveBeenCalledOnce();
      const [query, values] = pool.query.mock.calls[0];

      expect(query).toContain("INSERT INTO usuarios");
      expect(values[0]).toBe("nuevo@softjobs.com");
      expect(values[1]).not.toBe("123456");
      expect(bcrypt.compareSync("123456", values[1])).toBe(true);
      expect(values[2]).toBe("Backend Developer");
      expect(values[3]).toBe("Python");
      expect(result).toEqual(insertedUser);
    });

    it("should throw 409 when email is already registered", async () => {
      pool.query.mockRejectedValue({ code: "23505" });

      await expect(
        usersService.registerUser({
          email: "duplicate@softjobs.com",
          password: "123456",
          rol: "Frontend Developer",
          lenguage: "JavaScript",
        })
      ).rejects.toMatchObject({ code: 409, message: "El email ya está registrado" });
    });
  });

  describe("verifyCredentials", () => {
    it("should validate correct credentials with bcrypt", async () => {
      const hashedPassword = bcrypt.hashSync("123456");
      pool.query.mockResolvedValue({
        rows: [{ id: 1, email: "dev@softjobs.com", password: hashedPassword }],
        rowCount: 1,
      });

      const user = await usersService.verifyCredentials("dev@softjobs.com", "123456");

      expect(user.email).toBe("dev@softjobs.com");
      expect(pool.query).toHaveBeenCalledWith(
        "SELECT * FROM usuarios WHERE email = $1",
        ["dev@softjobs.com"]
      );
    });

    it("should throw 401 when email does not exist", async () => {
      pool.query.mockResolvedValue({ rows: [], rowCount: 0 });

      await expect(
        usersService.verifyCredentials("missing@softjobs.com", "123456")
      ).rejects.toMatchObject({ code: 401, message: "Email o contraseña incorrecta" });
    });

    it("should throw 401 when password is incorrect", async () => {
      const hashedPassword = bcrypt.hashSync("123456");
      pool.query.mockResolvedValue({
        rows: [{ id: 1, email: "dev@softjobs.com", password: hashedPassword }],
        rowCount: 1,
      });

      await expect(
        usersService.verifyCredentials("dev@softjobs.com", "wrong-password")
      ).rejects.toMatchObject({ code: 401, message: "Email o contraseña incorrecta" });
    });
  });

  describe("generateToken and login", () => {
    it("should generate a JWT with email in the payload", () => {
      const token = usersService.generateToken("dev@softjobs.com");
      const decoded = jwt.verify(token, config.jwt.secret);

      expect(decoded.email).toBe("dev@softjobs.com");
    });

    it("should return a token when logging in with valid credentials", async () => {
      const hashedPassword = bcrypt.hashSync("123456");
      pool.query.mockResolvedValue({
        rows: [{ id: 1, email: "dev@softjobs.com", password: hashedPassword }],
        rowCount: 1,
      });

      const { token } = await usersService.login("dev@softjobs.com", "123456");
      const decoded = jwt.verify(token, config.jwt.secret);

      expect(decoded.email).toBe("dev@softjobs.com");
    });
  });

  describe("getUserByEmail", () => {
    it("should return the user without the password field", async () => {
      pool.query.mockResolvedValue({
        rows: [
          {
            id: 1,
            email: "dev@softjobs.com",
            rol: "Full Stack Developer",
            lenguage: "JavaScript",
          },
        ],
        rowCount: 1,
      });

      const user = await usersService.getUserByEmail("dev@softjobs.com");

      expect(pool.query).toHaveBeenCalledWith(
        "SELECT id, email, rol, lenguage FROM usuarios WHERE email = $1",
        ["dev@softjobs.com"]
      );
      expect(user).toEqual({
        id: 1,
        email: "dev@softjobs.com",
        rol: "Full Stack Developer",
        lenguage: "JavaScript",
      });
      expect(user).not.toHaveProperty("password");
    });

    it("should throw 404 when user does not exist", async () => {
      pool.query.mockResolvedValue({ rows: [], rowCount: 0 });

      await expect(usersService.getUserByEmail("missing@softjobs.com")).rejects.toMatchObject({
        code: 404,
        message: "Usuario no encontrado",
      });
    });
  });
});
