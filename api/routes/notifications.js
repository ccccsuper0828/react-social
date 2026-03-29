import express from "express";
import { getNotifications, createNotification, markNotificationAsRead, markAllAsRead, getUnreadNotificationCount } from "../controllers/notification.js";

const router = express.Router();

router.get("/", getNotifications);
router.post("/", createNotification);
router.put("/read/:id", markNotificationAsRead);
router.put("/readall", markAllAsRead);
router.get("/unread/count", getUnreadNotificationCount);

export default router;
