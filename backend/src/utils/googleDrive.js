import { google } from "googleapis";
import fs from "fs";
import path from "path";
import config from "../config/config.js";

// Create temp directory if not exists
const TEMP_DIR = path.join(process.cwd(), "temp");
if (!fs.existsSync(TEMP_DIR)) fs.mkdirSync(TEMP_DIR);

// 🔐 Create OAuth2 Client per user
const createOAuth2Client = (user) => {
  const oauth2Client = new google.auth.OAuth2(
    config.GOOGLE_CLIENT_ID,
    config.GOOGLE_CLIENT_SECRET,
    config.GOOGLE_REDIRECT_URI
  );

  oauth2Client.setCredentials({
    access_token: user.accessToken,
    refresh_token: user.refreshToken,
  });

  return oauth2Client;
};

// 📁 Step 1: Create "RideBeats" folder in user's Drive
export const createRideBeatsFolder = async (user) => {
  const auth = createOAuth2Client(user);
  const drive = google.drive({ version: "v3", auth });

  const res = await drive.files.list({
    q: "name='RideBeats' and mimeType='application/vnd.google-apps.folder'",
    fields: "files(id, name)",
  });

  if (res.data.files.length > 0) {
    return res.data.files[0].id;
  }

  const fileMetadata = {
    name: "RideBeats",
    mimeType: "application/vnd.google-apps.folder",
  };

  const folder = await drive.files.create({
    resource: fileMetadata,
    fields: "id",
  });

  return folder.data.id;
};

// 🎵 Step 2: Upload a song to the RideBeats folder
export const uploadToDrive = async (user, filePath, fileName, folderId) => {
  const auth = createOAuth2Client(user);
  const drive = google.drive({ version: "v3", auth });

  const fileMetadata = {
    name: fileName,
    parents: [folderId],
  };

  const media = {
    mimeType: "audio/mpeg",
    body: fs.createReadStream(filePath),
  };

  const file = await drive.files.create({
    resource: fileMetadata,
    media,
    fields: "id, name, webContentLink",
  });

  return file.data;
};

// 🚀 Step 3: Stream + Temp Download + Auto Cleanup
export const streamFromDrive = async (user, fileId, res, req) => {
  try {
    const auth = createOAuth2Client(user);
    const drive = google.drive({ version: "v3", auth });

    // 1️⃣ Fetch metadata
    const { data: metadata } = await drive.files.get({
      fileId,
      fields: "name, size, mimeType",
    });

    const fileName = metadata.name;
    const fileSize = parseInt(metadata.size, 10);
    const mimeType = metadata.mimeType || "audio/mpeg";
    const tempPath = path.join(TEMP_DIR, fileName);

    // 2️⃣ Download temporarily from Google Drive
    const dest = fs.createWriteStream(tempPath);
    const response = await drive.files.get(
      { fileId, alt: "media" },
      { responseType: "stream" }
    );

    console.log(`⬇️ Downloading ${fileName} from Google Drive...`);

    await new Promise((resolve, reject) => {
      response.data.on("end", resolve).on("error", reject).pipe(dest);
    });

    console.log(`✅ Download complete: ${tempPath}`);

    // 3️⃣ Handle range request (for scrubbing)
    const range = req.headers.range;

    if (!range) {
      res.setHeader("Content-Type", mimeType);
      res.setHeader("Content-Length", fileSize);

      fs.createReadStream(tempPath)
        .on("end", () => {
          fs.unlink(tempPath, (err) => {
            if (err) console.error("❌ Failed to delete temp file:", err);
            else console.log("🧹 Deleted temp file after streaming");
          });
        })
        .pipe(res);

      return;
    }

    const CHUNK_SIZE = 10 ** 6; // 1MB chunk
    const start = Number(range.replace(/\D/g, ""));
    const end = Math.min(start + CHUNK_SIZE, fileSize - 1);
    const contentLength = end - start + 1;

    const headers = {
      "Content-Range": `bytes ${start}-${end}/${fileSize}`,
      "Accept-Ranges": "bytes",
      "Content-Length": contentLength,
      "Content-Type": mimeType,
    };

    res.writeHead(206, headers);

    const stream = fs.createReadStream(tempPath, { start, end });
    stream
      .on("end", () => {
        fs.unlink(tempPath, (err) => {
          if (err) console.error("❌ Delete failed:", err);
          else console.log("🧹 Temp file deleted successfully");
        });
      })
      .pipe(res);
  } catch (error) {
    console.error("Drive Stream Error:", error);
    res.status(500).json({
      success: false,
      message: "Error streaming file",
      error: error.message,
    });
  }
};

// 💾 Step 4: Download song from Google Drive as an attachment
export const downloadFromDrive = async (user, fileId, res) => {
  try {
    const auth = createOAuth2Client(user);
    const drive = google.drive({ version: "v3", auth });

    // Fetch file metadata
    const { data: metadata } = await drive.files.get({
      fileId,
      fields: "name, size, mimeType",
    });

    const fileName = metadata.name;
    const mimeType = metadata.mimeType || "audio/mpeg";
    const tempPath = path.join(process.cwd(), "temp", fileName);

    // Create write stream
    const dest = fs.createWriteStream(tempPath);

    // Download file from Drive
    const response = await drive.files.get(
      { fileId, alt: "media" },
      { responseType: "stream" }
    );

    console.log(`⬇️ Downloading ${fileName} from Google Drive...`);

    await new Promise((resolve, reject) => {
      response.data.on("end", resolve).on("error", reject).pipe(dest);
    });

    console.log(`✅ File downloaded to ${tempPath}`);

    // Set headers to trigger download in browser
    res.setHeader("Content-Type", mimeType);
    res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);

    // Send file as attachment
    const fileStream = fs.createReadStream(tempPath);
    fileStream.pipe(res);

    // Delete file after sending
    fileStream.on("close", () => {
      fs.unlink(tempPath, (err) => {
        if (err) console.error("❌ Failed to delete temp file:", err);
        else console.log(`🧹 Deleted local copy of ${fileName}`);
      });
    });
  } catch (error) {
    console.error("Download Error:", error);
    res
      .status(500)
      .json({ message: "Error downloading file", error: error.message });
  }
};
