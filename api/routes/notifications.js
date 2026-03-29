import express from "express";
import { getNotifications, markAsRead, getUnreadNotificationsCount, deleteNotification } from "../controllers/notification.js";

const router = express.Router();

router.get("/", getNotifications);
router.get("/unread", getUnreadNotificationsCount);
router.put("/read/:id", markAsRead);
router.delete("/:id", deleteNotification);

export default router;
