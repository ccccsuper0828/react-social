import express from "express";
import { searchUsers, searchPosts, searchAll } from "../controllers/search.js";

const router = express.Router();

router.get("/users", searchUsers);
router.get("/posts", searchPosts);
router.get("/all", searchAll);

export default router;
