import * as dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import rateLimit from "express-rate-limit";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const passwordHash = process.env.ADMIN_SECRET_KEY;
const jwtSecret = process.env.JWT_SECRET_KEY;
const getTimestamp = () => new Date().toLocaleString();

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  message: { error: "Too many login attempts, please try again in 15 minutes" },
});

// POST /api/admin/login — check password once, hand back a JWT token
export const adminLoginHandler = async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ error: "Password required" });
    }

    if (!passwordHash || !jwtSecret) {
      console.error(
        `${getTimestamp()} [authAdmin] Missing ADMIN_SECRET_KEY or JWT_SECRET_KEY in environment`,
      );
      return res
        .status(500)
        .json({ error: "Server authentication configuration error" });
    }
    // Compare the input password with the hashed password in environment variable
    const match = await bcrypt.compare(password, passwordHash);
    if (!match) {
      console.warn(
        `${getTimestamp()} [authAdmin] Failed login attempt from ${req.ip || req.socket.remoteAddress}.`,
      );
      return res.status(401).json({ error: "Unauthorized: Invalid password" });
    }

    console.log(
      `${getTimestamp()} [authAdmin] Successful login from ${req.ip || req.socket.remoteAddress}.`,
    );
    // Create a JWT token with role admin and expiration time 8 hours
    const token = jwt.sign({ role: "admin" }, jwtSecret, { expiresIn: "8h" });
    res.json({ token });
  } catch (err) {
    console.error(
      `${getTimestamp()} [authAdmin] Error in adminLoginHandler:`,
      err,
    );
    res
      .status(500)
      .json({ error: "Internal server error during authentication" });
  }
};

export const adminAuth = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.substring(7)
    : null;
  if (!token) {
    return res.status(401).json({ error: "Unauthorized: No token provided" });
  }

  try {
    if (!jwtSecret) {
      console.error(
        `${getTimestamp()} [authAdmin] Missing JWT_SECRET_KEY in environment`,
      );
      return res
        .status(500)
        .json({ error: "Server authentication configuration error" });
    }
    // Verify the token
    req.admin = jwt.verify(token, jwtSecret);
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ error: "Invalid or expired session. Please log in again." });
  }
};

export default adminAuth;
