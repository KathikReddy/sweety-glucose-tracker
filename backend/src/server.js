import "dotenv/config";
import app from "./app.js";
import pool from "./config/db.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET || !process.env.DATABASE_URL) {
      throw new Error("Required environment variables are missing.");
    }

    await pool.query("SELECT 1");

    console.log("PostgreSQL connected successfully.");

    const server = app.listen(PORT, () => {
      console.log(`Sweety API: http://localhost:${PORT}`);
      console.log(`Health: http://localhost:${PORT}/api/health`);
    });

    const shutdown = () => {
      server.close(async () => {
        await pool.end();
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Server startup failed:", error.message);
    await pool.end();
    process.exit(1);
  }
};

startServer();