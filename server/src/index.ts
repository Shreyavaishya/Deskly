import chatRouter from "./routes/chat.js";
import "dotenv/config";
import express from "express";
import cors from "cors";
import { testDatabaseConnection } from "./config/database.js";
import ticketsRouter from "./routes/tickets.js";
const app = express();
const PORT = Number(process.env.PORT || 8000);

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
  })
);

app.use(express.json({ limit: "1mb" }));

app.use("/api/chat", chatRouter);
app.use("/api/tickets", ticketsRouter);

app.get("/", (_req, res) => {
  res.json({
    name: "Deskly API",
    description: "AI-powered HR and IT helpdesk",
    version: "1.0.0",
    status: "running",
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/health/database", async (_req, res) => {
  try {
    const database = await testDatabaseConnection();

    res.json({
      success: true,
      status: "connected",
      database,
    });
  } catch (error) {
    console.error("Database connection failed:", error);

    res.status(503).json({
      success: false,
      status: "disconnected",
      message: "Database connection failed",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Deskly API running on http://localhost:${PORT}`);
});
