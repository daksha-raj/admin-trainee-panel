import express from "express";
import Post from "../models/Post.js";
import { authenticateToken } from "./auth.js";
import ExcelJS from "exceljs";

const router = express.Router();

// Dashboard page
router.get("/", authenticateToken, async (req, res) => {
  try {
    const posts = await Post.find({}).sort({ created_at: -1 });
    res.render("dashboard", {
      username: req.user.username,
      posts,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Download Excel by "Created By"
router.get("/download/:createdBy", authenticateToken, async (req, res) => {
  try {
    const createdBy = req.params.createdBy;

    const posts = await Post.find({ created_by: createdBy }).sort({ created_at: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Posts");

    worksheet.columns = [
      { header: "Trainee Name", key: "trainee_name", width: 30 },
      { header: "LinkedIn URL", key: "linkedin_url", width: 50 },
      { header: "Created At", key: "created_at", width: 25 },
      { header: "Created By", key: "created_by", width: 25 },
    ];

    posts.forEach((post) => {
      worksheet.addRow({
        trainee_name: post.trainee_name,
        linkedin_url: post.linkedin_url,
        created_at: post.created_at.toLocaleString(),
        created_by: post.created_by,
      });
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=posts_${createdBy}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error(err);
    res.status(500).send("Error generating Excel file");
  }
});

export default router;
