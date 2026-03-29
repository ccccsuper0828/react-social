import { db } from "../connect.js";
import jwt from "jsonwebtoken";
import moment from "moment";

export const getConversations = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = `SELECT DISTINCT 
                CASE WHEN m.senderId = ? THEN m.receiverId ELSE m.senderId END AS userId,
                u.name,
                u.profilePic,
                (SELECT content FROM messages WHERE (senderId = m.senderId AND receiverId = m.receiverId OR senderId = m.receiverId AND receiverId = m.senderId ORDER BY createdAt DESC LIMIT 1) AS lastMessage,
                (SELECT createdAt FROM messages WHERE (senderId = m.senderId AND receiverId = m.receiverId OR senderId = m.receiverId AND receiverId = m.senderId ORDER BY createdAt DESC LIMIT 1) AS lastMessageTime,
                (SELECT COUNT(*) FROM messages WHERE receiverId = ? AND senderId = CASE WHEN m.senderId = ? THEN m.receiverId ELSE m.senderId END AND isRead = 0) AS unreadCount
              FROM messages m
              JOIN users u ON u.id = CASE WHEN m.senderId = ? THEN m.receiverId ELSE m.senderId END
              WHERE m.senderId = ? OR m.receiverId = ?
              ORDER BY lastMessageTime DESC`;

    db.query(q, [userInfo.id, userInfo.id, userInfo.id, userInfo.id, userInfo.id, userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data);
    });
  });
};

export const getMessages = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const otherUserId = req.params.userId;

    const q = `SELECT m.*, u.name, u.profilePic FROM messages m
              JOIN users u ON u.id = m.senderId
              WHERE (m.senderId = ? AND m.receiverId = ?) OR (m.senderId = ? AND m.receiverId = ?)
              ORDER BY m.createdAt ASC`;

    db.query(q, [userInfo.id, otherUserId, otherUserId, userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data);
    });
  });
};

export const sendMessage = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = "INSERT INTO messages(`senderId`, `receiverId`, `content`, `createdAt`) VALUES (?)";
    const values = [
      userInfo.id,
      req.body.receiverId,
      req.body.content,
      moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
    ];

    db.query(q, [values], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json("Message has been sent.");
    });
  });
};

export const markAsRead = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const otherUserId = req.params.userId;

    const q = "UPDATE messages SET `isRead` = 1 WHERE `senderId` = ? AND `receiverId` = ? AND `isRead` = 0";

    db.query(q, [otherUserId, userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json("Messages marked as read.");
    });
  });
};

export const getUnreadCount = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = "SELECT COUNT(*) AS unreadCount FROM messages WHERE receiverId = ? AND isRead = 0";

    db.query(q, [userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data[0]);
    });
  });
};
