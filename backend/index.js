import app from "./src/app.js";
import config from "./src/config/config.js";
import connectDB from "./src/config/db.js";

connectDB();

app.use((err, req, res, next) => {
  console.error("Error : ", err.message);
  const status = err.status || 500;
  res
    .status(status)
    .json({ success: false, message: err.message || "Internal Server Error" });
  next();
});

const startServer = (port) => {
  const server = app.listen(port, () => {
    console.log(`✅ Server running on port ${port}`);
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.warn(`⚠️ Port ${port} in use. Trying ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error(err);
    }
  });
};

startServer(Number(config.PORT) || 5000);
