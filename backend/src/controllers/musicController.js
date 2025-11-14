import fs from "fs";
import multer from "multer";
import User from "../models/userModel.js";
import {
  createRideBeatsFolder,
  uploadToDrive,
  streamFromDrive,
  downloadFromDrive,
} from "../utils/googleDrive.js";
import Music from "../models/musicModel.js";

// temporary upload folder
const upload = multer({ dest: "uploads/" });

// Upload Route Handler
export const uploadSong = [
  upload.single("file"),
  async (req, res) => {
    try {
      const user = await User.findById(req.user.id);

      // 1️⃣ Ensure RideBeats folder exists
      const folderId = user.driveFolderId
        ? user.driveFolderId
        : await createRideBeatsFolder(user);

      if (!user.driveFolderId) {
        user.driveFolderId = folderId;
        await user.save();
      }

      // 2️⃣ Upload file to Drive
      const fileData = await uploadToDrive(
        user,
        req.file.path,
        req.file.originalname,
        folderId
      );

      // 3️⃣ Delete from local storage
      fs.unlinkSync(req.file.path);

      res.status(200).json({ success: true, file: fileData });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Upload failed" });
    }
  },
];

// Stream Route Handler
export const streamSong = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const fileId = req.params.fileId;
    await streamFromDrive(user, fileId, res, req); // ✅ pass req here
  } catch (error) {
    console.error("Stream Error:", error);
    res.status(500).json({ message: "Stream failed" });
  }
};

// ✅ Fetch all songs
export const getAllSongs = async (req, res, next) => {
  try {
    const songs = await Music.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: songs.length,
      songs,
    });
  } catch (error) {
    next(error);
  }
};

// ✅ Fetch single song
export const getSongById = async (req, res, next) => {
  try {
    const song = await Music.findById(req.params.id);
    if (!song) return res.status(404).json({ message: "Song not found" });
    res.status(200).json({ success: true, song });
  } catch (error) {
    next(error);
  }
};

// 🎶 Download song from Drive
export const downloadSong = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const fileId = req.params.fileId;
    await downloadFromDrive(user, fileId, res);
  } catch (error) {
    console.error("DownloadSong Error:", error);
    res.status(500).json({ message: "Error downloading song" });
  }
};
