import { db } from "../connect.js";
import jwt from "jsonwebtoken";
import moment from "moment";

export const getSavedPosts = (req, res) => {
  const token = req.cookies.accessToken;
  const userId = req.query.userId;
  
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const targetUserId = userId || userInfo.id;
    
    const q = `
      SELECT p.*, u.id AS userId, u.name, u.profilePic, sp.createdAt AS savedAt
      FROM saved_posts AS sp
      JOIN posts AS p ON sp.postId = p.id
      JOIN users AS u ON p.userId = u.id
      WHERE sp.userId = ?
      ORDER BY sp.createdAt DESC
    `;

    db.query(q, [targetUserId], (err, data) => {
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

    const postId = req.body.postId;
    
    const checkQ = "SELECT * FROM saved_posts WHERE userId = ? AND postId = ?";
    
    db.query(checkQ, [userInfo.id, postId], (checkErr, checkData) => {
      if (checkErr) return res.status(500).json(checkErr);
      
      if (checkData.length > 0) {
        const deleteQ = "DELETE FROM saved_posts WHERE userId = ? AND postId = ?";
        db.query(deleteQ, [userInfo.id, postId], (deleteErr) => {
          if (deleteErr) return res.status(500).json(deleteErr);
          return res.status(200).json("Post unsaved");
        });
      } else {
        const insertQ = "INSERT INTO saved_posts(`userId`, `postId`, `createdAt`) VALUES (?)";
        const values = [
          userInfo.id,
          postId,
          moment(Date.now()).format("YYYY-MM-DD HH:mm:ss")
        ];
        
        db.query(insertQ, [values], (insertErr) => {
          if (insertErr) return res.status(500).json(insertErr);
          return res.status(200).json("Post saved");
        });
      }
    });
  });
};

export const checkSaved = (req, res) => {
  const token = req.cookies.accessToken;
  const postId = req.query.postId;
  
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = "SELECT * FROM saved_posts WHERE userId = ? AND postId = ?";
    
    db.query(q, [userInfo.id, postId], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data.length > 0);
    });
  });
};
