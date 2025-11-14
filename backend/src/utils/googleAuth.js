import { google } from "googleapis";
import config from "../config/config.js";

const oauth2Client = new google.auth.OAuth2(
  config.GOOGLE_CLIENT_ID,
  config.GOOGLE_CLIENT_SECRET,
  config.GOOGLE_REDIRECT_URI
);

// Step 1: Generate Google login URL
export const getAuthUrl = () => {
  const scopes = [
    "https://www.googleapis.com/auth/drive.file",
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/userinfo.profile",
  ];

  return oauth2Client.generateAuthUrl({
    access_type: "offline", // so we get refresh_token too
    prompt: "consent",
    scope: scopes,
  });
};

// Step 2: Get tokens after callback
export const getUserTokens = async (code) => {
  const { tokens } = await oauth2Client.getToken(code);
  oauth2Client.setCredentials(tokens);
  return tokens;
};

// Step 3: Get Google user info
export const getGoogleUserInfo = async (access_token) => {
  const oauth2 = google.oauth2({
    auth: oauth2Client,
    version: "v2",
  });
  oauth2Client.setCredentials({ access_token });
  const { data } = await oauth2.userinfo.get();
  return data;
};
