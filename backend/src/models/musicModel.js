import mongoose from "mongoose";

const musicSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    driveFileId: { type: String, required: true },
    driveLink: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // optional, if you plan to add auth
  },
  { timestamps: true }
);

const Music = mongoose.model("Music", musicSchema);
export default Music;
