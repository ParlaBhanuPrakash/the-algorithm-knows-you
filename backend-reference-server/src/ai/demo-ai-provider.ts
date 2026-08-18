import { v4 as uuidv4 } from "uuid";
import type { Reel, ReelAnalysis, InterestProfile, Recommendation, Feedback, AIProvider } from "../../../shared/types/index.js";
import { TOPIC_TO_CLUSTER, CLUSTER_DEFINITIONS, CATEGORY_RULES } from "./knowledge-base.js";

const INTEREST_WEIGHTS = {
  contentRelevance: 0.25,
  interactionStrength: 0.20,
  crossReelRelationship: 0.25,
  repeatedSignal: 0.20,
  contextSimilarity: 0.10
};

export class DemoAIProvider implements AIProvider {
  async analyzeReel(reel: Reel): Promise<ReelAnalysis> {
    const rule = CATEGORY_RULES[reel.category];

    const engagementStrength = this.calculateEngagementStrength(reel);
    const interestSignal = this.calculateInterestSignal(engagementStrength, rule?.technologyRelevance ?? 0.5);

    return {
      reelId: reel.id,
      primaryTopic: rule?.primaryTopic ?? "General",
      secondaryTopics: rule?.secondaryTopics ?? [],
      context: rule?.context ?? "General technology content",
      intent: rule?.intent ?? "Content consumption",
      educationalRelevance: rule?.educationalRelevance ?? 0.5,
      technologyRelevance: rule?.technologyRelevance ?? 0.5,
      interestSignal,
      engagementStrength,
      explanation: this.generateAnalysisExplanation(reel, rule?.primaryTopic ?? "General", interestSignal)
    };
  }

  async inferInterests(analyses: ReelAnalysis[], reels: Reel[]): Promise<InterestProfile[]> {
    if (analyses.length === 0) {
      return [{
        id: uuidv4(),
        name: "Exploring",
        score: 0.3,
        confidence: "Low" as const,
        supportingReels: [],
        subInterests: [],
        explanation: "Not enough data to determine strong interests yet. Interact with more content to improve the profile."
      }];
    }

    // Step 1: Map all topics to clusters with signals
    const clusterSignals = new Map<string, { score: number; sources: string[]; reels: string[] }>();

    for (const analysis of analyses) {
      const reel = reels.find(r => r.id === analysis.reelId);
      if (!reel) continue;

      const interactionWeight = this.getInteractionWeight(reel);
      const allTopics = [analysis.primaryTopic, ...analysis.secondaryTopics, ...reel.extractedTopics, ...reel.inferredConcepts];

      for (const topic of allTopics) {
        const clusters = TOPIC_TO_CLUSTER[topic.toLowerCase()] || [topic];
        for (const cluster of clusters) {
          const existing = clusterSignals.get(cluster) || { score: 0, sources: [], reels: [] };

          // Content relevance
          const contentScore = INTEREST_WEIGHTS.contentRelevance * analysis.technologyRelevance;
          // Interaction strength
          const interactionScore = INTEREST_WEIGHTS.interactionStrength * interactionWeight;
          // Engagement
          const engagementScore = analysis.engagementStrength * 0.1;

          existing.score += contentScore + interactionScore + engagementScore;
          if (!existing.sources.includes(topic)) existing.sources.push(topic);
          if (!existing.reels.includes(reel.id)) existing.reels.push(reel.id);
          clusterSignals.set(cluster, existing);
        }
      }
    }

    // Step 2: Cross-reel relationship bonus
    for (const [cluster, data] of clusterSignals) {
      if (data.reels.length >= 2) {
        const crossReelBonus = INTEREST_WEIGHTS.crossReelRelationship * Math.min(data.reels.length / 3, 1.5);
        data.score += crossReelBonus;
      }
      // Repeated signal bonus
      if (data.sources.length >= 2) {
        const repeatedBonus = INTEREST_WEIGHTS.repeatedSignal * Math.min(data.sources.length / 3, 1.5);
        data.score += repeatedBonus;
      }
      clusterSignals.set(cluster, data);
    }

    // Step 3: Context similarity - if multiple related clusters are strong, boost the parent
    for (const [cluster, data] of clusterSignals) {
      const definition = CLUSTER_DEFINITIONS[cluster];
      if (definition) {
        let relatedBoost = 0;
        for (const related of definition.related) {
          const relatedData = clusterSignals.get(related);
          if (relatedData && relatedData.score > 0.3) {
            relatedBoost += INTEREST_WEIGHTS.contextSimilarity * relatedData.score * 0.5;
          }
        }
        data.score += relatedBoost;
        clusterSignals.set(cluster, data);
      }
    }

    // Step 4: Find dominant cluster and build interest profiles
    const sorted = [...clusterSignals.entries()]
      .filter(([, d]) => d.score > 0.15)
      .sort((a, b) => b[1].score - a[1].score);

    if (sorted.length === 0) {
      return [{
        id: uuidv4(),
        name: "Exploring",
        score: 0.3,
        confidence: "Low",
        supportingReels: reels.map(r => r.id),
        subInterests: [],
        explanation: "Not enough data to determine strong interests yet. Interact with more content to improve the profile."
      }];
    }

    const profiles: InterestProfile[] = [];
    const maxScore = sorted[0][1].score;

    for (const [cluster, data] of sorted.slice(0, 6)) {
      const normalizedScore = Math.min(data.score / maxScore, 1.0);
      const confidence = this.getConfidence(normalizedScore, data.reels.length);
      const definition = CLUSTER_DEFINITIONS[cluster];
      const subInterests = definition?.subInterests || [];

      // Determine which sub-interests are actually supported
      const supportedSubInterests = subInterests.filter(sub => {
        return clusterSignals.has(sub) && (clusterSignals.get(sub)?.score ?? 0) > 0.1;
      });

      profiles.push({
        id: uuidv4(),
        name: cluster,
        score: Math.round(normalizedScore * 100) / 100,
        confidence,
        supportingReels: data.reels,
        subInterests: supportedSubInterests.length > 0 ? supportedSubInterests : subInterests.slice(0, 3),
        explanation: this.generateInterestExplanation(cluster, data.sources, data.reels.length, normalizedScore)
      });
    }

    return profiles;
  }

  async generateRecommendations(
    profiles: InterestProfile[],
    reels: Reel[],
    feedback: Feedback[]
  ): Promise<Recommendation[]> {
    if (profiles.length === 0) return [];

    const recommendations: Recommendation[] = [];
    const negativeFeedback = feedback.filter(f => f.type === "not_relevant" || f.type === "less_like");
    const positiveFeedback = feedback.filter(f => f.type === "relevant" || f.type === "more_like");

    // Build a feedback adjustment map
    const feedbackAdjustments = new Map<string, number>();
    for (const fb of negativeFeedback) {
      const rec = fb.recommendationId;
      feedbackAdjustments.set(rec, (feedbackAdjustments.get(rec) || 0) - 0.2);
    }
    for (const fb of positiveFeedback) {
      const rec = fb.recommendationId;
      feedbackAdjustments.set(rec, (feedbackAdjustments.get(rec) || 0) + 0.2);
    }

    const topProfile = profiles[0];
    const RECOMMENDATION_DB = this.getRecommendationDatabase();

    // Find recommendations matching the top interests
    for (const profile of profiles.slice(0, 4)) {
      const matching = RECOMMENDATION_DB.filter(rec =>
        rec.detectedInterest.toLowerCase() === profile.name.toLowerCase() ||
        profile.subInterests.some(sub => sub.toLowerCase() === rec.detectedInterest.toLowerCase()) ||
        rec.category.toLowerCase() === profile.name.toLowerCase()
      );

      for (const rec of matching.slice(0, 2)) {
        const isHype = this.isHypeContent(rec.recommendedTopic);
        if (isHype) continue;

        const adj = feedbackAdjustments.get(rec.category) || 0;
        const confidence = this.getRecConfidence(profile.score + adj);

        recommendations.push({
          id: uuidv4(),
          currentReelId: profile.supportingReels[0] || reels[0]?.id || "",
          detectedInterest: profile.name,
          reason: rec.reason,
          recommendedTopic: rec.recommendedTopic,
          category: rec.category,
          connection: rec.connection,
          difficulty: rec.difficulty,
          confidence,
          educationalValue: rec.educationalValue
        });
      }
    }

    // If we don't have enough, add general recommendations
    if (recommendations.length < 3) {
      const generalRecs = RECOMMENDATION_DB.filter(r => r.category === "General");
      for (const rec of generalRecs.slice(0, 3 - recommendations.length)) {
        recommendations.push({
          id: uuidv4(),
          currentReelId: reels[0]?.id || "",
          detectedInterest: topProfile.name,
          reason: rec.reason,
          recommendedTopic: rec.recommendedTopic,
          category: rec.category,
          connection: rec.connection,
          difficulty: rec.difficulty,
          confidence: "Medium",
          educationalValue: rec.educationalValue
        });
      }
    }

    return recommendations;
  }

  private calculateEngagementStrength(reel: Reel): number {
    let strength = reel.watchPercentage / 100;
    if (reel.liked) strength += 0.2;
    if (reel.saved) strength += 0.25;
    if (reel.shared) strength += 0.15;
    return Math.min(strength / 1.6, 1.0);
  }

  private calculateInterestSignal(engagement: number, techRelevance: number): "Low" | "Medium" | "Medium-High" | "High" {
    const combined = engagement * 0.6 + techRelevance * 0.4;
    if (combined >= 0.8) return "High";
    if (combined >= 0.6) return "Medium-High";
    if (combined >= 0.4) return "Medium";
    return "Low";
  }

  private getInteractionWeight(reel: Reel): number {
    let weight = 0.3; // base for viewing
    if (reel.interactionType === "liked") weight = 0.6;
    if (reel.interactionType === "saved") weight = 0.8;
    if (reel.interactionType === "shared") weight = 0.7;
    if (reel.liked) weight += 0.1;
    if (reel.saved) weight += 0.15;
    if (reel.shared) weight += 0.1;
    weight += (reel.watchPercentage / 100) * 0.2;
    return Math.min(weight, 1.0);
  }

  private getConfidence(score: number, reelCount: number): "Low" | "Medium" | "High" {
    if (score >= 0.7 && reelCount >= 3) return "High";
    if (score >= 0.4 && reelCount >= 2) return "Medium";
    return "Low";
  }

  private getRecConfidence(score: number): "Low" | "Medium" | "High" {
    if (score >= 0.7) return "High";
    if (score >= 0.4) return "Medium";
    return "Low";
  }

  private generateAnalysisExplanation(reel: Reel, primaryTopic: string, signal: string): string {
    return `${reel.category} content with ${signal.toLowerCase()} interest signal. Primary topic identified as ${primaryTopic} based on content analysis and interaction pattern (watch: ${reel.watchPercentage}%, ${reel.interactionType}).`;
  }

  private generateInterestExplanation(cluster: string, sources: string[], reelCount: number, score: number): string {
    const sourceList = sources.slice(0, 4).join(", ");
    return `${cluster} appears to be a ${score >= 0.7 ? "strong" : "moderate"} interest based on ${reelCount} interaction${reelCount > 1 ? "s" : ""}. Evidence from: ${sourceList}. This is an inference from multiple interactions, not a definitive judgment.`;
  }

  isHypeContent(text: string): boolean {
    const hypePhrases = [
      "guaranteed job", "get hired instantly", "become an expert in 7 days",
      "ai will make you rich", "guaranteed placement", "100% job guarantee",
      "get rich quick", "zero to hero in a week"
    ];
    const lower = text.toLowerCase();
    return hypePhrases.some(phrase => lower.includes(phrase));
  }

  private getRecommendationDatabase() {
    return [
      {
        detectedInterest: "Software Engineering",
        recommendedTopic: "From Java Coding to Technical Interviews: A Practical DSA Roadmap",
        category: "DSA",
        reason: "Multiple interactions suggest interest in software engineering. This connects programming knowledge with interview preparation.",
        connection: "Bridges your programming interest with career-focused interview skills",
        difficulty: "Intermediate" as const,
        educationalValue: "Comprehensive DSA preparation guide connecting coding fundamentals to interview success"
      },
      {
        detectedInterest: "Software Engineering",
        recommendedTopic: "System Design Fundamentals for Software Engineers",
        category: "HLD",
        reason: "Software engineering interest combined with career preparation suggests readiness for system design concepts.",
        connection: "Advances your engineering skills from implementation to architecture",
        difficulty: "Intermediate" as const,
        educationalValue: "Core system design principles applicable to technical interviews and real-world engineering"
      },
      {
        detectedInterest: "Technical Interviews",
        recommendedTopic: "LeetCode Patterns: Mastering DSA Problem Solving",
        category: "DSA",
        reason: "Interview-focused interactions suggest DSA preparation would be valuable.",
        connection: "Directly supports your interview preparation journey",
        difficulty: "Intermediate" as const,
        educationalValue: "Pattern-based approach to solving DSA problems efficiently"
      },
      {
        detectedInterest: "Developer Career",
        recommendedTopic: "Building a Standout Developer Portfolio",
        category: "Career",
        reason: "Career-focused interactions suggest interest in professional development.",
        connection: "Helps translate your technical interests into career opportunities",
        difficulty: "Beginner" as const,
        educationalValue: "Practical guidance on showcasing technical skills to employers"
      },
      {
        detectedInterest: "AI",
        recommendedTopic: "Understanding Transformer Architecture: From Attention to GPT",
        category: "AI",
        reason: "AI technology interactions suggest genuine interest in understanding how AI systems work.",
        connection: "Deepens your AI knowledge beyond surface-level awareness",
        difficulty: "Advanced" as const,
        educationalValue: "Technical deep-dive into modern AI architecture"
      },
      {
        detectedInterest: "Developer Hardware",
        recommendedTopic: "Building an Optimal Development Environment on a Budget",
        category: "Hardware",
        reason: "Hardware interest combined with development focus suggests optimizing your setup.",
        connection: "Practical hardware knowledge for developers",
        difficulty: "Beginner" as const,
        educationalValue: "Cost-effective development setup recommendations"
      },
      {
        detectedInterest: "Web Development",
        recommendedTopic: "Full-Stack TypeScript: React, Node.js, and Beyond",
        category: "Web Development",
        reason: "Web development interactions suggest interest in modern full-stack practices.",
        connection: "Expands your development skills across the stack",
        difficulty: "Intermediate" as const,
        educationalValue: "End-to-end TypeScript application development"
      },
      {
        detectedInterest: "Programming",
        recommendedTopic: "Clean Code Principles Every Developer Should Know",
        category: "Software Engineering",
        reason: "Programming interactions suggest interest in improving code quality.",
        connection: "Elevates your programming from working code to maintainable code",
        difficulty: "Beginner" as const,
        educationalValue: "Foundational software engineering practices"
      },
      {
        detectedInterest: "General",
        recommendedTopic: "Introduction to Cybersecurity for Developers",
        category: "Cybersecurity",
        reason: "Broadening technical knowledge with security fundamentals.",
        connection: "Security awareness for all developers",
        difficulty: "Beginner" as const,
        educationalValue: "Essential security concepts for software development"
      },
      {
        detectedInterest: "General",
        recommendedTopic: "Cloud Computing Fundamentals: AWS, GCP, Azure Compared",
        category: "Cloud",
        reason: "Understanding cloud platforms is essential for modern development.",
        connection: "Modern deployment and infrastructure knowledge",
        difficulty: "Beginner" as const,
        educationalValue: "Cloud platform comparison and getting started guide"
      },
      {
        detectedInterest: "General",
        recommendedTopic: "Python for Automation and Scripting",
        category: "Python",
        reason: "Python is a versatile language useful across many domains.",
        connection: "Expands your programming toolkit",
        difficulty: "Beginner" as const,
        educationalValue: "Practical Python for everyday development tasks"
      }
    ];
  }
}
