import express from "express";
import { getPosts, addPost, deletePost, getLatestPosts, searchPosts } from "../controllers/post.js";

const router = express.Router();

router.get("/", getPosts);
router.get("/latest", getLatestPosts);
router.get("/search", searchPosts);
router.post("/", addPost);
router.delete("/:id", deletePost);

export default router;
