import type { Reel, ReelAnalysis, InterestProfile, Recommendation, Feedback, AIProvider } from "../../../shared/types/index.js";
import { DemoAIProvider } from "./demo-ai-provider.js";

/**
 * LiveAIProvider - Attempts to use an LLM API for analysis.
 * Falls back to DemoAIProvider on any failure.
 */
export class LiveAIProvider implements AIProvider {
  private fallback: DemoAIProvider;
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = "gpt-4o-mini") {
    this.apiKey = apiKey;
    this.model = model;
    this.fallback = new DemoAIProvider();
  }

  async analyzeReel(reel: Reel): Promise<ReelAnalysis> {
    try {
      const result = await this.callLLM<ReelAnalysis>(`Analyze this reel and return structured JSON:
Title: ${reel.title}
Description: ${reel.description}
Category: ${reel.category}
Topics: ${reel.extractedTopics.join(", ")}`);
      return { ...result, reelId: reel.id };
    } catch {
      console.warn("LiveAI analyzeReel failed, falling back to demo");
      return this.fallback.analyzeReel(reel);
    }
  }

  async inferInterests(analyses: ReelAnalysis[], reels: Reel[]): Promise<InterestProfile[]> {
    try {
      return await this.callLLM<InterestProfile[]>(`Based on these analyses, infer interest profiles:
${JSON.stringify(analyses.slice(0, 8))}`);
    } catch {
      console.warn("LiveAI inferInterests failed, falling back to demo");
      return this.fallback.inferInterests(analyses, reels);
    }
  }

  async generateRecommendations(profiles: InterestProfile[], reels: Reel[], feedback: Feedback[]): Promise<Recommendation[]> {
    try {
      return await this.callLLM<Recommendation[]>(`Generate technology recommendations for these profiles:
${JSON.stringify(profiles.slice(0, 4))}`);
    } catch {
      console.warn("LiveAI generateRecommendations failed, falling back to demo");
      return this.fallback.generateRecommendations(profiles, reels, feedback);
    }
  }

  private async callLLM<T>(prompt: string): Promise<T> {
    if (!this.apiKey) throw new Error("No API key configured");

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: "system", content: "You are an AI recommendation engine. Always respond with valid JSON." },
          { role: "user", content: prompt }
        ],
        temperature: 0.3,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) throw new Error(`LLM API error: ${response.status}`);

    const data = await response.json();
    const content = data.choices[0]?.message?.content;
    if (!content) throw new Error("Empty LLM response");

    return JSON.parse(content) as T;
  }
}

export function createAIProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER || "demo";
  const apiKey = process.env.LLM_API_KEY || "";
  const model = process.env.LLM_MODEL || "gpt-4o-mini";

  if (provider === "live" && apiKey) {
    console.log("Using Live AI Provider");
    return new LiveAIProvider(apiKey, model);
  }

  console.log("Using Demo AI Provider");
  return new DemoAIProvider();
}
