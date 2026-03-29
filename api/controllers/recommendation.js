import { db } from "../connect.js";
import jwt from "jsonwebtoken";

export const getRecommendedUsers = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    // Get users that the current user is not following
    // Prioritize users who are followed by people the current user follows
    const q = `
      SELECT DISTINCT 
        u.id, 
        u.username, 
        u.name, 
        u.profilePic,
        u.city,
        (SELECT COUNT(*) FROM relationships r2 
         WHERE r2.followedUserId = u.id) as followersCount,
        (SELECT COUNT(*) FROM relationships r3 
         WHERE r3.followerUserId = u.id 
         AND r3.followedUserId IN (
           SELECT followedUserId FROM relationships 
           WHERE followerUserId = ?
         )) as mutualConnections
      FROM users u
      WHERE u.id != ?
        AND u.id NOT IN (
          SELECT followedUserId FROM relationships 
          WHERE followerUserId = ?
        )
      ORDER BY mutualConnections DESC, followersCount DESC
      LIMIT 5
    `;

    db.query(q, [userInfo.id, userInfo.id, userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data);
    });
  });
};

export const getTrendingPosts = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = `
      SELECT p.*, u.id AS userId, u.name, u.profilePic,
             (SELECT COUNT(*) FROM likes WHERE postId = p.id) as likeCount,
             (SELECT COUNT(*) FROM comments WHERE postId = p.id) as commentCount
      FROM posts p
      JOIN users u ON p.userId = u.id
      WHERE p.createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      ORDER BY (likeCount + commentCount) DESC
      LIMIT 5
    `;

    db.query(q, (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data);
    });
  });
};
