import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../lib/database.js";
import { config } from "../lib/config.js";

const omitPassword = ({ password, ...user }) => user;

const registerUser = async ({ email, password, rol, lenguage }) => {
  const hashedPassword = bcrypt.hashSync(password);
  const query =
    "INSERT INTO usuarios (email, password, rol, lenguage) VALUES ($1, $2, $3, $4) RETURNING id, email, rol, lenguage";
  const values = [email, hashedPassword, rol, lenguage];

  try {
    const { rows } = await pool.query(query, values);
    return rows[0];
  } catch (error) {
    if (error.code === "23505") {
      throw { code: 409, message: "El email ya está registrado" };
    }
    throw error;
  }
};

const verifyCredentials = async (email, password) => {
  const query = "SELECT * FROM usuarios WHERE email = $1";
  const { rows, rowCount } = await pool.query(query, [email]);

  if (!rowCount) {
    throw { code: 401, message: "Email o contraseña incorrecta" };
  }

  const [user] = rows;
  const isPasswordValid = bcrypt.compareSync(password, user.password);

  if (!isPasswordValid) {
    throw { code: 401, message: "Email o contraseña incorrecta" };
  }

  return user;
};

const generateToken = (email) => {
  return jwt.sign({ email }, config.jwt.secret);
};

const login = async (email, password) => {
  await verifyCredentials(email, password);
  const token = generateToken(email);
  return { token };
};

const getUserByEmail = async (email) => {
  const query =
    "SELECT id, email, rol, lenguage FROM usuarios WHERE email = $1";
  const { rows, rowCount } = await pool.query(query, [email]);

  if (!rowCount) {
    throw { code: 404, message: "Usuario no encontrado" };
  }

  return omitPassword(rows[0]);
};

export const usersService = {
  registerUser,
  verifyCredentials,
  generateToken,
  login,
  getUserByEmail,
};
