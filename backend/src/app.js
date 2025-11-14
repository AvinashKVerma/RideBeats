import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import routes from "./routes/index.js";
import morgan from "morgan";

const app = express();

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));

app.use("/api/v1", routes);

app.get("/", (req, res) => {
  res.status(200).json({ message: "RideBeats backend running 🚀" });
});

export default app;
