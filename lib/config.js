import "dotenv/config";

export const config = {
  db: {
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    host: process.env.DB_HOST || "localhost",
    database: process.env.DB_DATABASE || "softjobs",
    port: Number(process.env.DB_PORT) || 5432,
  },
  server: {
    port: Number(process.env.PORT) || 3000,
  },
  jwt: {
    secret: process.env.JWT_SECRET || "az_AZ",
  },
};
