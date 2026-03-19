import { z } from "zod";

import type { VenueSuggestion } from "../types.js";

const suggestionSchema = z.object({
  venueName: z.string().min(2),
  location: z.string().min(2),
  estimatedCost: z.string().min(2),
  whyItFits: z.string().min(10)
});

const systemInstruction =
  "You are an events planner assistant. Return only valid JSON with venueName, location, estimatedCost, whyItFits. Keep answers realistic and concise.";

function extractJsonBlock(text: string): string {
  const fencedMatch = text.match(/```json\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }

  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return text.slice(firstBrace, lastBrace + 1).trim();
  }

  return text.trim();
}

export async function generateSuggestion(
  userPrompt: string,
  model: string,
  apiKey: string
): Promise<VenueSuggestion> {
  const normalizedModel = model.startsWith("models/") ? model : `models/${model}`;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/${normalizedModel}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      generationConfig: {
        temperature: 0.4,
        responseMimeType: "application/json"
      },
      contents: [
        {
          role: "user",
          parts: [
            {
              text:
                `${systemInstruction}\n\nCreate one venue recommendation for this event request: ${userPrompt}`
            }
          ]
        }
      ]
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini request failed: ${response.status} ${errorText}`);
  }

  const payload = (await response.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ text?: string }>;
      };
    }>;
  };

  const content = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!content) {
    throw new Error("AI response was empty.");
  }

  const parsed = JSON.parse(extractJsonBlock(content));
  return suggestionSchema.parse(parsed);
}
