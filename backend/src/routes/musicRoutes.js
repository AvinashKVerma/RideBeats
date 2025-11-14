import express from "express";
import {
  uploadSong,
  streamSong,
  getAllSongs,
  getSongById,
  downloadSong,
} from "../controllers/musicController.js";
import { verifyToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/upload", verifyToken, uploadSong);
router.get("/stream/:fileId", verifyToken, streamSong);
router.get("/all", getAllSongs);
router.get("/:id", getSongById);
router.get("/download/:fileId", verifyToken, downloadSong);

export default router;
