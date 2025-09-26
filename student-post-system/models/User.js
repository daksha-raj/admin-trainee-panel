import mongoose from "mongoose";

const postSchema = new mongoose.Schema({
  trainee_name: { type: String, required: true },
  linkedin_url: { type: String, required: true },
  created_at: { type: Date, default: Date.now },
  created_by: { type: String, required: true }
});

export default mongoose.model("Post", postSchema);
