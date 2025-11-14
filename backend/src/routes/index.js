import express from "express";
import authRoutes from "./authRoutes.js";
import musicRoutes from "./musicRoutes.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/music", musicRoutes);

export default router;
