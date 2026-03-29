import express from "express";
import { getSavedPosts, savePost, unsavePost, checkSaved } from "../controllers/save.js";

const router = express.Router();

router.get("/", getSavedPosts);
router.get("/check/:postId", checkSaved);
router.post("/", savePost);
router.delete("/:postId", unsavePost);

export default router;
