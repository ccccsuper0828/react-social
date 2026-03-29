import { db } from "../connect.js";
import jwt from "jsonwebtoken";
import moment from "moment";

export const getSavedPosts = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = `
      SELECT p.*, u.id AS userId, u.name, u.profilePic, s.createdAt as savedAt
      FROM saves s
      JOIN posts p ON s.postId = p.id
      JOIN users u ON p.userId = u.id
      WHERE s.userId = ?
      ORDER BY s.createdAt DESC
    `;

    db.query(q, [userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data);
    });
  });
};

export const savePost = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = "INSERT INTO saves(`userId`, `postId`, `createdAt`) VALUES (?)";
    const values = [
      userInfo.id,
      req.body.postId,
      moment(Date.now()).format("YYYY-MM-DD HH:mm:ss")
    ];

    db.query(q, [values], (err, data) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(400).json("Post already saved!");
        }
        return res.status(500).json(err);
      }
      return res.status(200).json("Post has been saved.");
    });
  });
};

export const unsavePost = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = "DELETE FROM saves WHERE `userId` = ? AND `postId` = ?";

    db.query(q, [userInfo.id, req.params.postId], (err, data) => {
      if (err) return res.status(500).json(err);
      if (data.affectedRows > 0)
        return res.status(200).json("Post has been unsaved.");
      return res.status(403).json("You haven't saved this post.");
    });
  });
};

export const checkSaved = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = "SELECT * FROM saves WHERE `userId` = ? AND `postId` = ?";

    db.query(q, [userInfo.id, req.params.postId], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json({ isSaved: data.length > 0 });
    });
  });
};
