import { db } from "../connect.js";
import jwt from "jsonwebtoken";
import moment from "moment";

export const getConversations = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = `
      SELECT 
        u.id,
        u.username,
        u.name,
        u.profilePic,
        m.content as lastMessage,
        m.createdAt as lastMessageTime,
        m.isRead,
        (SELECT COUNT(*) FROM messages 
         WHERE receiverId = ? AND senderId = u.id AND isRead = 0) as unreadCount
      FROM users u
      INNER JOIN (
        SELECT 
          CASE 
            WHEN senderId = ? THEN receiverId 
            ELSE senderId 
          END as userId,
          MAX(id) as maxId
        FROM messages
        WHERE senderId = ? OR receiverId = ?
        GROUP BY userId
      ) latest ON u.id = latest.userId
      INNER JOIN messages m ON m.id = latest.maxId
      ORDER BY m.createdAt DESC
    `;

    db.query(q, [userInfo.id, userInfo.id, userInfo.id, userInfo.id], (err, data) => {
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

    const q = `
      SELECT m.*, 
             sender.username as senderName, 
             sender.profilePic as senderProfilePic
      FROM messages m
      JOIN users sender ON m.senderId = sender.id
      WHERE (m.senderId = ? AND m.receiverId = ?) 
         OR (m.senderId = ? AND m.receiverId = ?)
      ORDER BY m.createdAt ASC
    `;

    db.query(q, [userInfo.id, otherUserId, otherUserId, userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      
      // Mark messages as read
      const updateQ = `UPDATE messages SET isRead = 1 
                       WHERE receiverId = ? AND senderId = ? AND isRead = 0`;
      db.query(updateQ, [userInfo.id, otherUserId], (err) => {
        if (err) console.log(err);
      });
      
      return res.status(200).json(data);
    });
  });
};

export const sendMessage = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = "INSERT INTO messages(`senderId`, `receiverId`, `content`, `createdAt`, `isRead`) VALUES (?)";
    const values = [
      userInfo.id,
      req.body.receiverId,
      req.body.content,
      moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
      0
    ];

    db.query(q, [values], (err, data) => {
      if (err) return res.status(500).json(err);
      
      // Create notification for receiver
      const notifQ = "INSERT INTO notifications(`userId`, `senderId`, `type`, `content`, `createdAt`, `isRead`) VALUES (?)";
      const notifValues = [
        req.body.receiverId,
        userInfo.id,
        'message',
        req.body.content.substring(0, 50),
        moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
        0
      ];
      
      db.query(notifQ, [notifValues], (err) => {
        if (err) console.log(err);
      });
      
      return res.status(200).json("Message has been sent.");
    });
  });
};

export const getUnreadCount = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = "SELECT COUNT(*) as count FROM messages WHERE receiverId = ? AND isRead = 0";
    
    db.query(q, [userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json({ count: data[0].count });
    });
  });
};
