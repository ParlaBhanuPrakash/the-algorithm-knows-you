export interface Reel {
  id: string;
  title: string;
  description: string;
  category: string;
  creator: string;
  interactionType: string;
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
  interestSignal: string;
  engagementStrength: number;
  explanation: string;
}

export interface InterestProfile {
  id: string;
  name: string;
  score: number;
  confidence: string;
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
  difficulty: string;
  confidence: string;
  educationalValue: string;
  sourceUrl?: string;
  videoUrl?: string;
}

export interface GraphNode {
  id: string;
  label: string;
  score: number;
  confidence: string;
  explanation: string;
  supportingReels: string[];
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

export interface HistoryEntry {
  day: number;
  reel: Reel;
  analysis?: ReelAnalysis;
  date: string;
}
