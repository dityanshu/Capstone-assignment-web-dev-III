require("dotenv").config();
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const jwt = require("jsonwebtoken");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || "http://localhost:5173", methods: ["GET", "POST"] }
});
const onlineDonors = new Map();
app.set("io", io);
app.set("onlineDonors", onlineDonors);

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => res.json({ success: true, message: "Blood Donation Management API is running" }));
app.get("/api/health", (req, res) => res.json({ status: "ok", timestamp: new Date().toISOString() }));

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/donors", require("./routes/donorRoutes"));
app.use("/api/requests", require("./routes/requestRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Authentication required"));
    socket.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch { next(new Error("Invalid socket token")); }
});
io.on("connection", socket => {
  if (socket.user.role === "donor") {
    onlineDonors.set(String(socket.user.id), socket.id);
    socket.join(`donor:${socket.user.id}`);
  }
  if (socket.user.role === "hospital") socket.join(String(socket.user.id));
  socket.on("disconnect", () => {
    if (socket.user.role === "donor" && onlineDonors.get(String(socket.user.id)) === socket.id) {
      onlineDonors.delete(String(socket.user.id));
    }
  });
});

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => server.listen(PORT, () => console.log(`API listening on port ${PORT}`)))
  .catch(err => { console.error("Startup failed:", err.message); process.exit(1); });
