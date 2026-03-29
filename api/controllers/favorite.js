import { db } from "../connect.js";
import jwt from "jsonwebtoken";
import moment from "moment";

export const getFavorites = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const userId = req.query.userId || userInfo.id;

    const q = `SELECT p.*, u.id AS userId, name, profilePic FROM favorites AS f 
              JOIN posts AS p ON (p.id = f.postId) 
              JOIN users AS u ON (u.id = p.userId) 
              WHERE f.userId = ? 
              ORDER BY f.createdAt DESC`;

    db.query(q, [userId], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data);
    });
  });
};

export const addFavorite = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = "INSERT INTO favorites(`userId`, `postId`, `createdAt`) VALUES (?)";
    const values = [
      userInfo.id,
      req.body.postId,
      moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
    ];

    db.query(q, [values], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json("Post has been added to favorites.");
    });
  });
};

export const deleteFavorite = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = "DELETE FROM favorites WHERE `postId`=? AND `userId` = ?";

    db.query(q, [req.params.postId, userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      if (data.affectedRows > 0)
        return res.status(200).json("Post has been removed from favorites.");
      return res.status(403).json("You can remove only your favorite!");
    });
  });
};

export const checkFavorite = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = "SELECT * FROM favorites WHERE `postId`=? AND `userId`=?";

    db.query(q, [req.query.postId, userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data.length > 0);
    });
  });
};
