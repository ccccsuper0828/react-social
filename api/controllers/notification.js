import { db } from "../connect.js";
import jwt from "jsonwebtoken";
import moment from "moment";

export const getNotifications = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = `
      SELECT n.*, 
             sender.username as senderName, 
             sender.profilePic as senderProfilePic,
             p.img as postImg
      FROM notifications n
      JOIN users sender ON n.senderId = sender.id
      LEFT JOIN posts p ON n.postId = p.id
      WHERE n.userId = ?
      ORDER BY n.createdAt DESC
      LIMIT 50
    `;

    db.query(q, [userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data);
    });
  });
};

export const markAsRead = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const notificationId = req.params.id;
    
    if (notificationId === 'all') {
      // Mark all as read
      const q = "UPDATE notifications SET isRead = 1 WHERE userId = ?";
      db.query(q, [userInfo.id], (err, data) => {
        if (err) return res.status(500).json(err);
        return res.status(200).json("All notifications marked as read.");
      });
    } else {
      // Mark specific notification as read
      const q = "UPDATE notifications SET isRead = 1 WHERE id = ? AND userId = ?";
      db.query(q, [notificationId, userInfo.id], (err, data) => {
        if (err) return res.status(500).json(err);
        return res.status(200).json("Notification marked as read.");
      });
    }
  });
};

export const getUnreadNotificationsCount = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = "SELECT COUNT(*) as count FROM notifications WHERE userId = ? AND isRead = 0";
    
    db.query(q, [userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json({ count: data[0].count });
    });
  });
};

export const deleteNotification = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = "DELETE FROM notifications WHERE id = ? AND userId = ?";
    
    db.query(q, [req.params.id, userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      if (data.affectedRows > 0)
        return res.status(200).json("Notification has been deleted.");
      return res.status(403).json("You can delete only your notifications.");
    });
  });
};

// Helper function to create notification (used by other controllers)
export const createNotification = (userId, senderId, type, postId = null, content = null) => {
  const q = "INSERT INTO notifications(`userId`, `senderId`, `type`, `postId`, `content`, `createdAt`, `isRead`) VALUES (?)";
  const values = [
    userId,
    senderId,
    type,
    postId,
    content,
    moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
    0
  ];

  return new Promise((resolve, reject) => {
    db.query(q, [values], (err, data) => {
      if (err) reject(err);
      else resolve(data);
    });
  });
};
