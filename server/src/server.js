import express from "express";
import cors from "cors";
import "dotenv/config";
import { query } from "./db/pool.js";
import { initTables } from "./db/initDb.js";
import publicRoute from "./routes/publicRoute.js";
import adminRoute from "./routes/adminRoute.js";
import {
  adminAuth,
  adminLoginHandler,
  loginLimiter,
} from "./middleware/authAdmin.js";

const app = express();
const PORT = process.env.PORT || 5001;

app.use(
  cors({
    origin: function (origin, callback) {
      callback(null, true);
    },
    credentials: true,
  }),
);
app.use(express.json());

app.get("/api/health", async (req, res) => {
  try {
    await query("SELECT 1");
    res.json({ status: "ok" });
  } catch (err) {
    console.error("Healthcheck DB error:", err);
    res.status(500).json({ status: "error", error: "Database unavailable" });
  }
});

app.post("/api/admin/login", loginLimiter, adminLoginHandler);
app.use("/api/admin", adminAuth, adminRoute);
app.use("/api/public", publicRoute);

async function startServer() {
  try {
    await initTables();
    console.log("[db] Tables verified/initialized.");

    app.listen(PORT, () => {
      console.log(`[server] Server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error("[server] Failed to initialize database:", err);
    process.exit(1);
  }
}

startServer();
