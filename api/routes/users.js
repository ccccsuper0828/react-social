import express from "express";
import { getUser, updateUser, searchUsers, getRecommendedUsers } from "../controllers/user.js";

const router = express.Router()

router.get("/find/:userId", getUser)
router.put("/", updateUser)
router.get("/search", searchUsers)
router.get("/recommended", getRecommendedUsers)

export default router