import express from "express";
import mongoose from "mongoose";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Routes
import authRoutes from "./routes/auth.js";
import dashboardRoutes from "./routes/dashboard.js";
import traineeRoutes from "./routes/trainee.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cookieParser());

// View engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// MongoDB connect
mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/admin_data")
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB error:", err));

// Routes
app.use("/", authRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/trainee", traineeRoutes);

// Start server
app.listen(3000, () =>
  console.log("🚀 Server running at http://localhost:3000")
);
