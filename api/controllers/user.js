import { db } from "../connect.js";
import jwt from "jsonwebtoken";

export const getUser = (req, res) => {
  const userId = req.params.userId;
  const q = "SELECT * FROM users WHERE id=?";

  db.query(q, [userId], (err, data) => {
    if (err) return res.status(500).json(err);
    if (data.length === 0) return res.status(404).json("User not found!");
    const { password, ...info } = data[0];
    return res.json(info);
  });
};

export const updateUser = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not authenticated!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q =
      "UPDATE users SET `name`=?,`city`=?,`website`=?,`profilePic`=?,`coverPic`=? WHERE id=? ";

    db.query(
      q,
      [
        req.body.name,
        req.body.city,
        req.body.website,
        req.body.coverPic,
        req.body.profilePic,
        userInfo.id,
      ],
      (err, data) => {
        if (err) res.status(500).json(err);
        if (data.affectedRows > 0) return res.json("Updated!");
        return res.status(403).json("You can update only your profile!");
      }
    );
  });
};

export const searchUsers = (req, res) => {
  const searchTerm = req.query.q;
  const q = "SELECT id, username, name, profilePic FROM users WHERE username LIKE ? OR name LIKE ? LIMIT 10";

  db.query(q, [`%${searchTerm}%`, `%${searchTerm}%`], (err, data) => {
    if (err) return res.status(500).json(err);
    return res.status(200).json(data);
  });
};

export const getRecommendedUsers = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = `SELECT u.id, u.username, u.name, u.profilePic, 
              (SELECT COUNT(*) FROM relationships WHERE followerUserId = u.id) AS followerCount,
              (SELECT COUNT(*) FROM relationships WHERE followerUserId = ? AND followedUserId = u.id) AS isFollowing
              FROM users u
              WHERE u.id != ? 
              AND u.id NOT IN (SELECT followedUserId FROM relationships WHERE followerUserId = ?)
              ORDER BY followerCount DESC
              LIMIT 5`;

    db.query(q, [userInfo.id, userInfo.id, userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data);
    });
  });
};
