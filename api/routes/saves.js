import express from "express";
import { getSavedPosts, savePost, checkSaved } from "../controllers/save.js";

const router = express.Router();

router.get("/", getSavedPosts);
router.post("/", savePost);
router.get("/check", checkSaved);

export default router;
