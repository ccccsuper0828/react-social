import express from "express";
import { getStories, addStory, deleteStory, deleteExpiredStories } from "../controllers/story.js";

const router = express.Router();

router.get("/", getStories);
router.post("/", addStory);
router.delete("/:id", deleteStory);
router.delete("/expired/all", deleteExpiredStories);

export default router;
