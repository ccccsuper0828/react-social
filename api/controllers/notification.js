import { db } from "../connect.js";
import jwt from "jsonwebtoken";
import moment from "moment";

export const getNotifications = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = `
      SELECT n.*, u.name AS fromUserName, u.profilePic AS fromUserProfilePic, p.img AS postImg
      FROM notifications AS n
      LEFT JOIN users AS u ON n.fromUserId = u.id
      LEFT JOIN posts AS p ON n.postId = p.id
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

export const getUnreadCount = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = "SELECT COUNT(*) AS count FROM notifications WHERE userId = ? AND `read` = 0";
    
    db.query(q, [userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data[0]);
    });
  });
};

export const markAsRead = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = "UPDATE notifications SET `read` = 1 WHERE userId = ?";
    
    db.query(q, [userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json("Notifications marked as read");
    });
  });
};

export const createNotification = (userId, type, fromUserId, postId = null, commentId = null) => {
  const q = "INSERT INTO notifications(`userId`, `type`, `fromUserId`, `postId`, `commentId`, `createdAt`) VALUES (?)";
  const values = [
    userId,
    type,
    fromUserId,
    postId,
    commentId,
    moment(Date.now()).format("YYYY-MM-DD HH:mm:ss")
  ];

  db.query(q, [values], (err) => {
    if (err) console.log("Notification error:", err);
  });
};
