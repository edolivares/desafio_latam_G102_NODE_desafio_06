import pkg from "pg";
import { config } from "./config.js";

const { Pool } = pkg;

export const pool = new Pool({
  ...config.db,
  allowExitOnIdle: true,
});

if (process.env.NODE_ENV !== "test") {
  try {
    await pool.query("SELECT NOW()");
    console.log("Database connected successfully");
  } catch (error) {
    console.log("Error connecting to database:", error.message);
  }
}
