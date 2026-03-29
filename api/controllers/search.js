import { db } from "../connect.js";
import jwt from "jsonwebtoken";

export const search = (req, res) => {
  const query = req.query.q;
  const token = req.cookies.accessToken;
  
  if (!token) return res.status(401).json("Not logged in!");
  
  if (!query || query.trim() === '') {
    return res.status(400).json("Search query is required");
  }

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const searchQuery = `%${query}%`;
    
    const usersQuery = "SELECT id, username, name, profilePic, city FROM users WHERE name LIKE ? OR username LIKE ? LIMIT 10";
    const postsQuery = `
      SELECT p.*, u.id AS userId, u.name, u.profilePic 
      FROM posts AS p 
      JOIN users AS u ON (u.id = p.userId) 
      WHERE p.desc LIKE ? 
      ORDER BY p.createdAt DESC 
      LIMIT 20
    `;

    const results = {
      users: [],
      posts: []
    };

    db.query(usersQuery, [searchQuery, searchQuery], (err, users) => {
      if (err) return res.status(500).json(err);
      results.users = users;

      db.query(postsQuery, [searchQuery], (err, posts) => {
        if (err) return res.status(500).json(err);
        results.posts = posts;
        return res.status(200).json(results);
      });
    });
  });
};
