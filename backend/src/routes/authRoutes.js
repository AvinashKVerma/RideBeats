import express from "express";
import { googleCallback, googleLogin } from "../controllers/authController.js";
import { verifyToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/test", (req, res) => {
  res.json({ message: "Auth route working fine" });
});

router.get("/user", verifyToken, (req, res) => {
  try {
    // verifyToken attaches the user to req.user
    if (!req.user)
      return res.status(401).json({ message: "Not authenticated" });

    // return minimal user info
    const { _id, name, email, googleId } = req.user;
    res.json({ user: { id: _id, name, email, googleId } });
  } catch (error) {
    return res.status(500).json({ error });
  }
});

router.get("/login", (req, res) => {
  try {
    res.send("Auth");
  } catch (error) {
    res.json({ error });
  }
});

router.get("/google", googleLogin);
router.get("/google/callback", googleCallback);

export default router;
