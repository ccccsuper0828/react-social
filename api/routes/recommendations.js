import express from "express";
import { getRecommendedUsers, getTrendingPosts } from "../controllers/recommendation.js";

const router = express.Router();

router.get("/users", getRecommendedUsers);
router.get("/trending", getTrendingPosts);

export default router;
