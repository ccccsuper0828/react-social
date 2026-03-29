import { db } from "../connect.js";
import jwt from "jsonwebtoken";

export const searchUsers = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const searchQuery = req.query.q;
    if (!searchQuery) return res.status(400).json("Search query is required!");

    const q = `SELECT id, username, name, profilePic FROM users 
               WHERE (username LIKE ? OR name LIKE ?) AND id != ? 
               LIMIT 20`;
    
    const searchPattern = `%${searchQuery}%`;
    
    db.query(q, [searchPattern, searchPattern, userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data);
    });
  });
};

export const searchPosts = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const searchQuery = req.query.q;
    if (!searchQuery) return res.status(400).json("Search query is required!");

    const q = `SELECT p.*, u.id AS userId, u.name, u.profilePic 
               FROM posts AS p 
               JOIN users AS u ON (u.id = p.userId)
               WHERE p.desc LIKE ? 
               ORDER BY p.createdAt DESC 
               LIMIT 20`;
    
    const searchPattern = `%${searchQuery}%`;
    
    db.query(q, [searchPattern], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data);
    });
  });
};

export const searchAll = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const searchQuery = req.query.q;
    if (!searchQuery) return res.status(400).json("Search query is required!");

    const searchPattern = `%${searchQuery}%`;
    
    // Search users
    const userQuery = `SELECT id, username, name, profilePic FROM users 
                       WHERE (username LIKE ? OR name LIKE ?) AND id != ? 
                       LIMIT 10`;
    
    // Search posts
    const postQuery = `SELECT p.*, u.id AS userId, u.name, u.profilePic 
                       FROM posts AS p 
                       JOIN users AS u ON (u.id = p.userId)
                       WHERE p.desc LIKE ? 
                       ORDER BY p.createdAt DESC 
                       LIMIT 10`;
    
    db.query(userQuery, [searchPattern, searchPattern, userInfo.id], (err, users) => {
      if (err) return res.status(500).json(err);
      
      db.query(postQuery, [searchPattern], (err, posts) => {
        if (err) return res.status(500).json(err);
        
        return res.status(200).json({
          users: users,
          posts: posts
        });
      });
    });
  });
};
