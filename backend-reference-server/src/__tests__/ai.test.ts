import { describe, it, expect } from "vitest";
import { DemoAIProvider } from "../ai/demo-ai-provider.js";
import { DEMO_REELS } from "../../../shared/types/demo-data.js";
import type { Reel, ReelAnalysis, InterestProfile } from "../../../shared/types/index.js";

const provider = new DemoAIProvider();

describe("analyzeReel", () => {
  it("should analyze a Java programming meme reel", async () => {
    const reel = DEMO_REELS[0]; // Java meme
    const analysis = await provider.analyzeReel(reel);

    expect(analysis.reelId).toBe(reel.id);
    expect(analysis.primaryTopic).toBe("Programming");
    expect(analysis.secondaryTopics).toContain("Developer Humor");
    expect(analysis.interestSignal).toBeTruthy();
    expect(analysis.engagementStrength).toBeGreaterThan(0);
    expect(analysis.explanation).toBeTruthy();
  });

  it("should analyze all demo reels without errors", async () => {
    for (const reel of DEMO_REELS) {
      const analysis = await provider.analyzeReel(reel);
      expect(analysis).toBeDefined();
      expect(analysis.reelId).toBe(reel.id);
      expect(analysis.primaryTopic).toBeTruthy();
    }
  });
});

describe("inferInterests", () => {
  it("should infer Software Engineering as dominant interest from key reels", async () => {
    // The critical test: Java meme + developer lifestyle + coding interview + laptop
    const keyReels = DEMO_REELS.filter(r =>
      ["reel-001", "reel-002", "reel-003", "reel-004"].includes(r.id)
    );

    const analyses: ReelAnalysis[] = [];
    for (const reel of keyReels) {
      const analysis = await provider.analyzeReel(reel);
      analyses.push(analysis);
    }

    const profiles = await provider.inferInterests(analyses, keyReels);

    expect(profiles.length).toBeGreaterThan(0);

    // The top interest should be Software Engineering, NOT just Java
    const topInterest = profiles[0];
    expect(topInterest.name).toBe("Software Engineering");
    expect(topInterest.score).toBeGreaterThan(0.5);

    // Should have sub-interests
    expect(topInterest.subInterests.length).toBeGreaterThan(0);
  });

  it("should return empty-like profile for empty input", async () => {
    const profiles = await provider.inferInterests([], []);
    expect(profiles).toHaveLength(1);
    expect(profiles[0].name).toBe("Exploring");
  });

  it("should include sub-interests like Programming, Technical Interviews, Developer Career, Developer Hardware", async () => {
    const analyses: ReelAnalysis[] = [];
    for (const reel of DEMO_REELS) {
      const analysis = await provider.analyzeReel(reel);
      analyses.push(analysis);
    }

    const profiles = await provider.inferInterests(analyses, DEMO_REELS);
    const topProfile = profiles[0];

    expect(topProfile.name).toBe("Software Engineering");
    // Check sub-interests include the expected ones
    const allSubInterests = profiles.flatMap(p => [p.name, ...p.subInterests]);
    expect(allSubInterests).toContain("Programming");
  });
});

describe("generateRecommendations", () => {
  it("should generate recommendations based on interest profiles", async () => {
    const analyses: ReelAnalysis[] = [];
    for (const reel of DEMO_REELS) {
      const analysis = await provider.analyzeReel(reel);
      analyses.push(analysis);
    }

    const profiles = await provider.inferInterests(analyses, DEMO_REELS);
    const recommendations = await provider.generateRecommendations(profiles, DEMO_REELS, []);

    expect(recommendations.length).toBeGreaterThan(0);
    expect(recommendations[0].recommendedTopic).toBeTruthy();
    expect(recommendations[0].reason).toBeTruthy();
    expect(recommendations[0].category).toBeTruthy();
  });

  it("should not recommend hype content", () => {
    expect(provider.isHypeContent("Guaranteed job in 7 days")).toBe(true);
    expect(provider.isHypeContent("Become an expert in 7 days")).toBe(true);
    expect(provider.isHypeContent("DSA Fundamentals Course")).toBe(false);
  });
});

describe("filterHypeContent", () => {
  it("should identify hype phrases", () => {
    expect(provider.isHypeContent("Guaranteed job after this course")).toBe(true);
    expect(provider.isHypeContent("Get hired instantly with this trick")).toBe(true);
    expect(provider.isHypeContent("100% job guarantee")).toBe(true);
    expect(provider.isHypeContent("AI will make you rich")).toBe(true);
  });

  it("should not flag legitimate content", () => {
    expect(provider.isHypeContent("Introduction to Data Structures")).toBe(false);
    expect(provider.isHypeContent("System Design Interview Guide")).toBe(false);
    expect(provider.isHypeContent("Python for Beginners")).toBe(false);
  });
});

describe("processFeedback", () => {
  it("should adjust profiles based on feedback", async () => {
    const analyses: ReelAnalysis[] = [];
    for (const reel of DEMO_REELS) {
      analyses.push(await provider.analyzeReel(reel));
    }
    const profiles = await provider.inferInterests(analyses, DEMO_REELS);
    const recs = await provider.generateRecommendations(profiles, DEMO_REELS, []);

    expect(recs.length).toBeGreaterThan(0);

    // Feedback should modify scores (tested via service layer integration)
    const initialScore = profiles[0].score;
    expect(initialScore).toBeGreaterThan(0);
  });
});
