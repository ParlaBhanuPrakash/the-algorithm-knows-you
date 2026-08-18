export interface Reel {
  id: string;
  title: string;
  description: string;
  category: string;
  creator: string;
  interactionType: "viewed" | "liked" | "saved" | "shared";
  watchPercentage: number;
  liked: boolean;
  saved: boolean;
  shared: boolean;
  timestamp: string;
  extractedTopics: string[];
  inferredConcepts: string[];
}

export interface ReelAnalysis {
  reelId: string;
  primaryTopic: string;
  secondaryTopics: string[];
  context: string;
  intent: string;
  educationalRelevance: number;
  technologyRelevance: number;
  interestSignal: "Low" | "Medium" | "Medium-High" | "High";
  engagementStrength: number;
  explanation: string;
}

export interface InterestProfile {
  id: string;
  name: string;
  score: number;
  confidence: "Low" | "Medium" | "High";
  supportingReels: string[];
  subInterests: string[];
  explanation: string;
}

export interface Recommendation {
  id: string;
  currentReelId: string;
  detectedInterest: string;
  reason: string;
  recommendedTopic: string;
  category: string;
  connection: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  confidence: "Low" | "Medium" | "High";
  educationalValue: string;
}

export interface Feedback {
  recommendationId: string;
  type: "relevant" | "not_relevant" | "too_easy" | "too_difficult" | "more_like" | "less_like";
  timestamp: string;
}

export interface InterestSignal {
  source: string;
  strength: number;
  type: string;
}

export interface GraphNode {
  id: string;
  label: string;
  score: number;
  confidence: "Low" | "Medium" | "High";
  explanation: string;
  supportingReels: string[];
  x?: number;
  y?: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  weight: number;
}

export interface InterestGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface AIProvider {
  analyzeReel(reel: Reel): Promise<ReelAnalysis>;
  inferInterests(analyses: ReelAnalysis[], reels: Reel[]): Promise<InterestProfile[]>;
  generateRecommendations(profiles: InterestProfile[], reels: Reel[], feedback: Feedback[]): Promise<Recommendation[]>;
}
