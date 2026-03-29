import express from "express";
import { getNotifications, getUnreadCount, markAsRead } from "../controllers/notification.js";

const router = express.Router();

router.get("/", getNotifications);
router.get("/unread/count", getUnreadCount);
router.put("/read", markAsRead);

export default router;
