import { db } from "../connect.js";
import jwt from "jsonwebtoken";
import moment from "moment";

export const getConversations = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = `
      SELECT c.*, 
        CASE 
          WHEN c.user1Id = ? THEN u2.id 
          ELSE u1.id 
        END AS otherUserId,
        CASE 
          WHEN c.user1Id = ? THEN u2.name 
          ELSE u1.name 
        END AS otherUserName,
        CASE 
          WHEN c.user1Id = ? THEN u2.profilePic 
          ELSE u1.profilePic 
        END AS otherUserProfilePic,
        (SELECT text FROM messages WHERE (senderId = c.user1Id AND receiverId = c.user2Id) OR (senderId = c.user2Id AND receiverId = c.user1Id) ORDER BY createdAt DESC LIMIT 1) AS lastMessage,
        (SELECT createdAt FROM messages WHERE (senderId = c.user1Id AND receiverId = c.user2Id) OR (senderId = c.user2Id AND receiverId = c.user1Id) ORDER BY createdAt DESC LIMIT 1) AS lastMessageTime
      FROM conversations AS c
      LEFT JOIN users AS u1 ON c.user1Id = u1.id
      LEFT JOIN users AS u2 ON c.user2Id = u2.id
      WHERE c.user1Id = ? OR c.user2Id = ?
      ORDER BY c.lastMessageAt DESC
    `;

    db.query(q, [userInfo.id, userInfo.id, userInfo.id, userInfo.id, userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data);
    });
  });
};

export const getMessages = (req, res) => {
  const token = req.cookies.accessToken;
  const otherUserId = req.params.userId;
  
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = `
      SELECT m.*, u.id AS senderId, u.name AS senderName, u.profilePic AS senderProfilePic
      FROM messages AS m
      JOIN users AS u ON m.senderId = u.id
      WHERE (m.senderId = ? AND m.receiverId = ?) OR (m.senderId = ? AND m.receiverId = ?)
      ORDER BY m.createdAt ASC
    `;

    db.query(q, [userInfo.id, otherUserId, otherUserId, userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      
      const updateQ = "UPDATE messages SET `read` = 1 WHERE senderId = ? AND receiverId = ? AND `read` = 0";
      db.query(updateQ, [otherUserId, userInfo.id], (updateErr) => {
        if (updateErr) console.log(updateErr);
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

    const receiverId = req.body.receiverId;
    const text = req.body.text;

    const messageQ = "INSERT INTO messages(`senderId`, `receiverId`, `text`, `createdAt`) VALUES (?)";
    const messageValues = [
      userInfo.id,
      receiverId,
      text,
      moment(Date.now()).format("YYYY-MM-DD HH:mm:ss")
    ];

    db.query(messageQ, [messageValues], (err, data) => {
      if (err) return res.status(500).json(err);

      const user1Id = Math.min(userInfo.id, receiverId);
      const user2Id = Math.max(userInfo.id, receiverId);

      const convQ = `
        INSERT INTO conversations(\`user1Id\`, \`user2Id\`, \`lastMessageAt\`) 
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE \`lastMessageAt\` = ?
      `;
      const now = moment(Date.now()).format("YYYY-MM-DD HH:mm:ss");
      
      db.query(convQ, [user1Id, user2Id, now, now], (convErr) => {
        if (convErr) console.log(convErr);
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

    const q = "SELECT COUNT(*) AS count FROM messages WHERE receiverId = ? AND `read` = 0";
    
    db.query(q, [userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data[0]);
    });
  });
};
