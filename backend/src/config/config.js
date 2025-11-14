import dotenv from "dotenv";

// 1️⃣ Load all variables from .env into process.env
dotenv.config();

// 2️⃣ Create a config object to centralize environment variables
const config = {
  PORT: process.env.PORT || 4000,
  MONGO_URI: process.env.MONGO_URI,
  NODE_ENV: process.env.NODE_ENV,
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  GOOGLE_REDIRECT_URI: process.env.GOOGLE_REDIRECT_URI,
  JWT_SECRET: process.env.JWT_SECRET,
};

// 3️⃣ Export it so you can use config.PORT etc. anywhere
export default config;
