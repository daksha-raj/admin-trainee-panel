import express from "express";
import Post from "../models/Post.js";
import { authenticateToken } from "./auth.js";

const router = express.Router();

router.get("/", authenticateToken, (req, res) => {
  res.render("traineeForm");
});

router.post("/", authenticateToken, async (req, res) => {
  const { trainee_name, linkedin_url } = req.body;
  await Post.create({
    trainee_name,
    linkedin_url,
    created_at: new Date(),
    created_by: req.user.username,
  });
  
  res.json({ success: true });
});

router.get("/days", authenticateToken, async (req, res) => {
  const posts = await Post.find({ created_by: req.user.username });
  const days = posts.map((p) => new Date(p.created_at).getDate());
  res.json({ days });
});

export default router;
