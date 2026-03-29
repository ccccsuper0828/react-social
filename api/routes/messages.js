import express from "express";
import { getConversations, getMessages, sendMessage, markAsRead, getUnreadCount } from "../controllers/message.js";

const router = express.Router();

router.get("/conversations", getConversations);
router.get("/:userId", getMessages);
router.post("/", sendMessage);
router.put("/read/:userId", markAsRead);
router.get("/unread/count", getUnreadCount);

export default router;
