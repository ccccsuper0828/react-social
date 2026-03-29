import { db } from "../connect.js";
import jwt from "jsonwebtoken";
import moment from "moment";

export const getStories = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    // Clean up expired stories first
    const cleanupQ = "DELETE FROM stories WHERE expiresAt < NOW()";
    db.query(cleanupQ, (err) => {
      if (err) console.log("Error cleaning up expired stories:", err);
    });

    // Get stories from followed users and current user
    const q = `SELECT DISTINCT s.*, u.name, u.profilePic 
               FROM stories AS s 
               JOIN users AS u ON (u.id = s.userId)
               WHERE s.userId = ? 
                  OR s.userId IN (
                    SELECT followedUserId FROM relationships 
                    WHERE followerUserId = ?
                  )
               AND s.expiresAt > NOW()
               ORDER BY s.createdAt DESC 
               LIMIT 20`;

    db.query(q, [userInfo.id, userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data);
    });
  });
};

export const addStory = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const now = moment(Date.now());
    const expiresAt = now.clone().add(24, 'hours');

    const q = "INSERT INTO stories(`img`, `createdAt`, `expiresAt`, `userId`) VALUES (?)";
    const values = [
      req.body.img,
      now.format("YYYY-MM-DD HH:mm:ss"),
      expiresAt.format("YYYY-MM-DD HH:mm:ss"),
      userInfo.id,
    ];

    db.query(q, [values], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json("Story has been created.");
    });
  });
};

export const deleteStory = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = "DELETE FROM stories WHERE `id`=? AND `userId` = ?";

    db.query(q, [req.params.id, userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      if (data.affectedRows > 0)
        return res.status(200).json("Story has been deleted.");
      return res.status(403).json("You can delete only your story!");
    });
  });
};
