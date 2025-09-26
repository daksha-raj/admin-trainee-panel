import express from "express";
import mongoose from "mongoose";
import bodyParser from "body-parser";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import Post from "./models/User.js"; // ⚡ Replace with your Post schema file

// ✅ Load environment variables
dotenv.config();

// ✅ Needed for __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ✅ Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cookieParser());

// ✅ View engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ✅ MongoDB Connect
mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/linkdin_posts")
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB error:", err));

/* ----------------- User Schema ----------------- */
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["admin", "trainee"], required: true } 
});
const User = mongoose.model("User", UserSchema);

/* ----------------- Auth Middleware ------------import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Post from "../models/Post.js";
import mongoose from "mongoose";

const router = express.Router();

// User schema
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["admin", "trainee"], required: true } 
});
const User = mongoose.model("User", UserSchema);

// Auth middleware
export function authenticateToken(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.redirect("/login");

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.redirect("/login");
    req.user = user;
    next();
  });
}

// Routes
router.get("/login", (req, res) => res.render("authentication_login"));
router.get("/register", (req, res) => res.render("authentication_register"));

router.post("/register", async (req, res) => {
  const { username, password } = req.body;
  const existingUser = await User.findOne({ username });
  if (existingUser) return res.send("User already exists");

  const hashedPassword = await bcrypt.hash(password, 10);
  await User.create({ username, password: hashedPassword, role: "admin" });
  res.redirect("/login");
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.send("User not found");

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) return res.send("Invalid password");

  const token = jwt.sign(
    { id: user._id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.cookie("token", token, { httpOnly: true });
  res.redirect("/dashboard");
});

router.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/login");
});

export default router;
----- */
function authenticateToken(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.redirect("/login");

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.redirect("/login");
    req.user = user;
    next();
  });
}

/* ----------------- Routes ----------------- */
app.get("/", (req, res) => {
  res.redirect("/login");
});

// ✅ Register Page
app.get("/register", (req, res) => {
  res.render("authentication_register");
});

app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  const existingUser = await User.findOne({ username });
  if (existingUser) return res.send("User already exists");

  const hashedPassword = await bcrypt.hash(password, 10);
  await User.create({ username, password: hashedPassword, role: "trainee"  });

  res.redirect("/login");
});

// ✅ Login Page
app.get("/login", (req, res) => {
  res.render("authentication_login");
});

app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.send("User not found");

  // Role check 👇
  if (user.role !== "trainee") {
    return res.send("Access denied: Only trainees can log in here");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) return res.send("Invalid password");

  const token = jwt.sign(
    { id: user._id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.cookie("token", token, { httpOnly: true });
  res.redirect("/dashboard");
});


// ✅ Protected Dashboard
app.get("/dashboard", authenticateToken, async  (req, res) => {
  try {
    const posts = await Post.find({ created_by: req.user.username }).sort({ created_at: -1 });
    res.render("authentication_dashboard", {
      username: req.user.username,
      posts
    });
  } catch (err) {
    console.error("❌ Error loading dashboard:", err);
    res.status(500).send("Server error");
  }
});

// ✅ Logout
app.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/login");
});

/* ----------------- Trainee Panel ----------------- */
app.get("/trainee", authenticateToken, (req, res) => {
  res.render("traineeForm");
});

// Save trainee post
app.post("/trainee", authenticateToken, async (req, res) => {
  const { trainee_name, linkedin_url } = req.body;

  await Post.create({
    trainee_name,
    linkedin_url,
    created_at: new Date(),
    created_by: req.user.username,
  });

  res.json({ success: true });
});

// API: return submitted days for logged-in user
app.get("/trainee/days", authenticateToken, async (req, res) => {
  const posts = await Post.find({ created_by: req.user.username });
  const days = posts.map((p) => new Date(p.created_at).getDate());
  res.json({ days });
});

/* ----------------- Server ----------------- */
app.listen(4000, () =>
  console.log("🚀 Server running at http://localhost:4000")
);
