import express from "express";
import { getFavorites, addFavorite, deleteFavorite, checkFavorite } from "../controllers/favorite.js";

const router = express.Router();

router.get("/", getFavorites);
router.post("/", addFavorite);
router.delete("/:postId", deleteFavorite);
router.get("/check", checkFavorite);

export default router;
