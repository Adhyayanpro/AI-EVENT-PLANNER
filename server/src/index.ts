import "dotenv/config";

import cors from "cors";
import express from "express";

import { connectDatabase } from "./db.js";
import { createPlansRouter } from "./routes/plans.js";

const port = Number(process.env.PORT ?? "4000");
const mongoUri = process.env.MONGODB_URI;
const geminiApiKey = process.env.GEMINI_API_KEY ?? process.env.GOOGLE_API_KEY;
const geminiModel = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:5173";

if (!mongoUri) {
  throw new Error("Missing MONGODB_URI in environment.");
}

if (!geminiApiKey) {
  throw new Error("Missing GEMINI_API_KEY (or GOOGLE_API_KEY) in environment.");
}

await connectDatabase(mongoUri);

const app = express();
app.use(cors({ origin: frontendUrl }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/plans", createPlansRouter(geminiApiKey, geminiModel));

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
