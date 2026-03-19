export type VenueSuggestion = {
  venueName: string;
  location: string;
  estimatedCost: string;
  whyItFits: string;
};

export type PlannerRecord = {
  _id: string;
  userPrompt: string;
  suggestion: VenueSuggestion;
  createdAt: string;
  updatedAt: string;
};
