import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import {
  getAuthUrl,
  getUserTokens,
  getGoogleUserInfo,
} from "../utils/googleAuth.js";

export const googleLogin = (req, res) => {
  const url = getAuthUrl();
  res.redirect(url);
};

export const googleCallback = async (req, res) => {
  try {
    const code = req.query.code;
    const tokens = await getUserTokens(code);
    const userData = await getGoogleUserInfo(tokens.access_token);

    let user = await User.findOne({ googleId: userData.id });
    if (!user) {
      user = await User.create({
        googleId: userData.id,
        name: userData.name,
        email: userData.email,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
      });
    } else {
      user.accessToken = tokens.access_token;
      if (tokens.refresh_token) user.refreshToken = tokens.refresh_token;
      await user.save();
    }

    const jwtToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // If a redirect_uri is provided (mobile deep-link), redirect there with token
    const redirectUri = req.query.redirect_uri;
    if (redirectUri) {
      // ensure token is sent as query param
      const target = `${redirectUri}${
        redirectUri.includes("?") ? "&" : "?"
      }token=${jwtToken}`;
      return res.redirect(target);
    }

    // Default web redirect
    res.redirect(`http://localhost:3000/dashboard?token=${jwtToken}`);
  } catch (error) {
    console.error("Google Auth Error:", error);
    res.status(500).json({ message: "Authentication failed" });
  }
};
