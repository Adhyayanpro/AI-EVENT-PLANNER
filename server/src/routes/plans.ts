import { Router } from "express";
import { z } from "zod";

import { PlanRecord } from "../models/PlanRecord.js";
import { generateSuggestion } from "../services/aiPlanner.js";

const requestSchema = z.object({
  prompt: z.string().min(12, "Please provide more details for the event request.")
});

export function createPlansRouter(apiKey: string, model: string): Router {
  const router = Router();

  router.get("/history", async (_req, res) => {
    const history = await PlanRecord.find().sort({ createdAt: -1 }).limit(20).lean();
    res.json({ history });
  });

  router.post("/suggest", async (req, res) => {
    const parseResult = requestSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: parseResult.error.issues[0]?.message ?? "Invalid request." });
    }

    try {
      const suggestion = await generateSuggestion(parseResult.data.prompt, model, apiKey);

      const saved = await PlanRecord.create({
        userPrompt: parseResult.data.prompt,
        suggestion
      });

      const history = await PlanRecord.find().sort({ createdAt: -1 }).limit(20).lean();

      return res.status(201).json({
        current: saved,
        history
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to generate plan.";
      return res.status(500).json({ error: message });
    }
  });

  return router;
}
