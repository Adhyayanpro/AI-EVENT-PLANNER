import mongoose from "mongoose";

const venueSuggestionSchema = new mongoose.Schema(
  {
    venueName: { type: String, required: true },
    location: { type: String, required: true },
    estimatedCost: { type: String, required: true },
    whyItFits: { type: String, required: true }
  },
  { _id: false }
);

const planRecordSchema = new mongoose.Schema(
  {
    userPrompt: { type: String, required: true, trim: true },
    suggestion: { type: venueSuggestionSchema, required: true }
  },
  { timestamps: true }
);

export const PlanRecord =
  mongoose.models.PlanRecord || mongoose.model("PlanRecord", planRecordSchema);
