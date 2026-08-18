import { v4 as uuidv4 } from "uuid";
import { getDb } from "../db/index.js";
import { createAIProvider } from "../ai/index.js";
import { seedDemoData } from "../db/seed.js";
import type { Reel, ReelAnalysis, InterestProfile, Recommendation, Feedback, InterestGraph, GraphNode, GraphEdge } from "../../../shared/types/index.js";
import { CLUSTER_DEFINITIONS } from "../ai/knowledge-base.js";

const ai = createAIProvider();
const DEFAULT_USER = "demo-user-001";

// In-memory cache for current session
let cachedAnalyses: ReelAnalysis[] = [];
let cachedProfiles: InterestProfile[] = [];
let cachedRecommendations: Recommendation[] = [];
let cachedFeedback: Feedback[] = [];

export async function loadDemoData() {
  seedDemoData();
  cachedAnalyses = [];
  cachedProfiles = [];
  cachedRecommendations = [];
  cachedFeedback = [];
}

export function getReels(): Reel[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM reels ORDER BY timestamp ASC").all() as any[];
  return rows.map(rowToReel);
}

export async function analyzeReels(): Promise<ReelAnalysis[]> {
  const reels = getReels();
  if (reels.length === 0) {
    return [];
  }

  const analyses: ReelAnalysis[] = [];
  for (const reel of reels) {
    const analysis = await ai.analyzeReel(reel);
    analyses.push(analysis);
  }

  cachedAnalyses = analyses;
  return analyses;
}

export async function inferInterests(): Promise<InterestProfile[]> {
  const reels = getReels();
  if (cachedAnalyses.length === 0) {
    await analyzeReels();
  }

  const profiles = await ai.inferInterests(cachedAnalyses, reels);

  // Persist to DB
  const db = getDb();
  db.exec("DELETE FROM interest_profiles WHERE user_id = 'demo-user-001'");
  const insert = db.prepare(`
    INSERT INTO interest_profiles (id, user_id, name, score, confidence, supporting_reels, sub_interests, explanation)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const profile of profiles) {
    insert.run(
      profile.id,
      "demo-user-001",
      profile.name,
      profile.score,
      profile.confidence,
      JSON.stringify(profile.supportingReels),
      JSON.stringify(profile.subInterests),
      profile.explanation
    );
  }

  cachedProfiles = profiles;
  return profiles;
}

export async function generateRecommendations(): Promise<Recommendation[]> {
  const reels = getReels();
  if (cachedProfiles.length === 0) {
    await inferInterests();
  }

  const recommendations = await ai.generateRecommendations(cachedProfiles, reels, cachedFeedback);

  // Persist to DB
  const db = getDb();
  db.exec("DELETE FROM recommendations WHERE user_id = 'demo-user-001'");
  const insert = db.prepare(`
    INSERT INTO recommendations (id, user_id, current_reel_id, detected_interest, reason, recommended_topic, category, connection, difficulty, confidence, educational_value)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const rec of recommendations) {
    insert.run(
      rec.id,
      "demo-user-001",
      rec.currentReelId,
      rec.detectedInterest,
      rec.reason,
      rec.recommendedTopic,
      rec.category,
      rec.connection,
      rec.difficulty,
      rec.confidence,
      rec.educationalValue
    );
  }

  cachedRecommendations = recommendations;
  return recommendations;
}

export function getInterests(): InterestProfile[] {
  return cachedProfiles;
}

export function getRecommendations(): Recommendation[] {
  return cachedRecommendations;
}

export function getHistory() {
  const reels = getReels();
  return reels.map((reel, idx) => ({
    day: idx + 1,
    reel,
    analysis: cachedAnalyses.find(a => a.reelId === reel.id),
    date: reel.timestamp
  }));
}

export async function processFeedback(feedback: Feedback): Promise<{ profiles: InterestProfile[]; recommendations: Recommendation[] }> {
  cachedFeedback.push(feedback);

  // Persist feedback
  const db = getDb();
  db.prepare(`
    INSERT INTO recommendation_feedback (recommendation_id, user_id, feedback_type)
    VALUES (?, ?, ?)
  `).run(feedback.recommendationId, "demo-user-001", feedback.type);

  // Apply feedback to profiles
  const rec = cachedRecommendations.find(r => r.id === feedback.recommendationId);
  if (rec) {
    const profile = cachedProfiles.find(p => p.name === rec.detectedInterest || p.name === rec.category);
    if (profile) {
      switch (feedback.type) {
        case "more_like":
          profile.score = Math.min(profile.score + 0.1, 1.0);
          break;
        case "less_like":
          profile.score = Math.max(profile.score - 0.15, 0.05);
          break;
        case "relevant":
          profile.score = Math.min(profile.score + 0.05, 1.0);
          break;
        case "not_relevant":
          profile.score = Math.max(profile.score - 0.1, 0.05);
          break;
        case "too_easy":
          // No score change, but note for difficulty adjustment
          break;
        case "too_difficult":
          break;
      }
    }
  }

  // Regenerate recommendations with updated profiles
  const newRecs = await generateRecommendations();
  return { profiles: cachedProfiles, recommendations: newRecs };
}

export async function resetDemo(): Promise<void> {
  await loadDemoData();
  cachedAnalyses = [];
  cachedProfiles = [];
  cachedRecommendations = [];
  cachedFeedback = [];
}

export function buildInterestGraph(profiles: InterestProfile[]): InterestGraph {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  for (const profile of profiles) {
    nodes.push({
      id: profile.id,
      label: profile.name,
      score: profile.score,
      confidence: profile.confidence,
      explanation: profile.explanation,
      supportingReels: profile.supportingReels
    });

    for (const sub of profile.subInterests) {
      const subId = `sub-${sub.toLowerCase().replace(/\s+/g, "-")}`;
      if (!nodes.find(n => n.id === subId)) {
        const def = CLUSTER_DEFINITIONS[sub];
        nodes.push({
          id: subId,
          label: sub,
          score: profile.score * 0.7,
          confidence: profile.confidence === "High" ? "Medium" : "Low",
          explanation: `Sub-interest of ${profile.name}, inferred from related content interactions.`,
          supportingReels: profile.supportingReels
        });
        if (def) {
          for (const rel of def.subInterests.slice(0, 2)) {
            const relId = `sub-${rel.toLowerCase().replace(/\s+/g, "-")}`;
            if (!nodes.find(n => n.id === relId)) {
              nodes.push({
                id: relId,
                label: rel,
                score: profile.score * 0.4,
                confidence: "Low",
                explanation: `Related to ${sub} through interest cluster.`,
                supportingReels: []
              });
            }
          }
        }
      }
      edges.push({
        source: profile.id,
        target: subId,
        weight: profile.score * 0.8
      });
    }
  }

  return { nodes, edges };
}

// ─── Reel CRUD ────────────────────────────────────────────────────

export function createReel(data: Partial<Reel>): Reel {
  const db = getDb();
  const id = data.id || `reel-${uuidv4().slice(0, 8)}`;
  const reel: Reel = {
    id,
    title: data.title || "Untitled Reel",
    description: data.description || "",
    category: data.category || "General",
    creator: data.creator || "unknown",
    interactionType: data.interactionType || "viewed",
    watchPercentage: data.watchPercentage ?? 0,
    liked: data.liked ?? false,
    saved: data.saved ?? false,
    shared: data.shared ?? false,
    timestamp: data.timestamp || new Date().toISOString(),
    extractedTopics: data.extractedTopics || [],
    inferredConcepts: data.inferredConcepts || [],
  };
  db.prepare(`
    INSERT INTO reels (id, title, description, category, creator, interaction_type, watch_percentage, liked, saved, shared, timestamp, extracted_topics, inferred_concepts)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    reel.id, reel.title, reel.description, reel.category, reel.creator,
    reel.interactionType, reel.watchPercentage, reel.liked ? 1 : 0,
    reel.saved ? 1 : 0, reel.shared ? 1 : 0, reel.timestamp,
    JSON.stringify(reel.extractedTopics), JSON.stringify(reel.inferredConcepts)
  );
  return reel;
}

export function updateReel(id: string, data: Partial<Reel>): Reel | null {
  const db = getDb();
  const existing = db.prepare("SELECT * FROM reels WHERE id = ?").get(id) as any;
  if (!existing) return null;

  const reel = { ...rowToReel(existing), ...data, id };
  db.prepare(`
    UPDATE reels SET title=?, description=?, category=?, creator=?, interaction_type=?,
    watch_percentage=?, liked=?, saved=?, shared=?, timestamp=?, extracted_topics=?, inferred_concepts=?,
    updated_at=datetime('now')
    WHERE id = ?
  `).run(
    reel.title, reel.description, reel.category, reel.creator, reel.interactionType,
    reel.watchPercentage, reel.liked ? 1 : 0, reel.saved ? 1 : 0, reel.shared ? 1 : 0,
    reel.timestamp, JSON.stringify(reel.extractedTopics), JSON.stringify(reel.inferredConcepts), id
  );
  return reel;
}

export function deleteReel(id: string): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM reels WHERE id = ?").run(id);
  if (result.changes > 0) {
    db.prepare("DELETE FROM reel_interactions WHERE reel_id = ?").run(id);
    db.prepare("DELETE FROM saved_reels WHERE reel_id = ?").run(id);
    return true;
  }
  return false;
}

export function getReelById(id: string): Reel | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM reels WHERE id = ?").get(id) as any;
  return row ? rowToReel(row) : null;
}

export function searchReels(query: string, category?: string, page = 1, limit = 20): { reels: Reel[]; total: number } {
  const db = getDb();
  let sql = "SELECT * FROM reels WHERE 1=1";
  let countSql = "SELECT COUNT(*) as total FROM reels WHERE 1=1";
  const params: any[] = [];
  const countParams: any[] = [];

  if (query) {
    sql += " AND (title LIKE ? OR description LIKE ? OR category LIKE ? OR creator LIKE ?)";
    countSql += " AND (title LIKE ? OR description LIKE ? OR category LIKE ? OR creator LIKE ?)";
    const q = `%${query}%`;
    params.push(q, q, q, q);
    countParams.push(q, q, q, q);
  }
  if (category) {
    sql += " AND category = ?";
    countSql += " AND category = ?";
    params.push(category);
    countParams.push(category);
  }

  sql += " ORDER BY timestamp DESC LIMIT ? OFFSET ?";
  params.push(limit, (page - 1) * limit);

  const rows = db.prepare(sql).all(...params) as any[];
  const totalRow = db.prepare(countSql).get(...countParams) as any;
  return { reels: rows.map(rowToReel), total: totalRow?.total || 0 };
}

export function getReelCategories(): string[] {
  const db = getDb();
  const rows = db.prepare("SELECT DISTINCT category FROM reels ORDER BY category").all() as any[];
  return rows.map((r: any) => r.category);
}

// ─── Reel Interactions ────────────────────────────────────────────

export function recordInteraction(reelId: string, interactionType: string): { id: number } {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO reel_interactions (user_id, reel_id, interaction_type)
    VALUES (?, ?, ?)
  `).run(DEFAULT_USER, reelId, interactionType);

  // Update reel's interaction fields
  const updates: Record<string, string> = {
    liked: "liked = 1",
    saved: "saved = 1",
    shared: "shared = 1",
    viewed: "watch_percentage = MAX(watch_percentage, 50)"
  };
  if (updates[interactionType]) {
    db.prepare(`UPDATE reels SET ${updates[interactionType]}, updated_at = datetime('now') WHERE id = ?`).run(reelId);
  }
  return { id: result.lastInsertRowid as number };
}

export function getInteractionStats() {
  const db = getDb();
  const stats = db.prepare(`
    SELECT interaction_type, COUNT(*) as count
    FROM reel_interactions
    GROUP BY interaction_type
  `).all() as any[];
  const total = db.prepare("SELECT COUNT(*) as total FROM reel_interactions").get() as any;
  return { breakdown: stats, totalInteractions: total?.total || 0 };
}

// ─── Saved Reels ──────────────────────────────────────────────────

export function saveReel(reelId: string, note = ""): { saved: boolean } {
  const db = getDb();
  try {
    db.prepare("INSERT OR IGNORE INTO saved_reels (user_id, reel_id, note) VALUES (?, ?, ?)").run(DEFAULT_USER, reelId, note);
    db.prepare("UPDATE reels SET saved = 1, updated_at = datetime('now') WHERE id = ?").run(reelId);
    return { saved: true };
  } catch {
    return { saved: false };
  }
}

export function unsaveReel(reelId: string): { unsaved: boolean } {
  const db = getDb();
  const result = db.prepare("DELETE FROM saved_reels WHERE user_id = ? AND reel_id = ?").run(DEFAULT_USER, reelId);
  if (result.changes > 0) {
    db.prepare("UPDATE reels SET saved = 0, updated_at = datetime('now') WHERE id = ?").run(reelId);
  }
  return { unsaved: result.changes > 0 };
}

export function getSavedReels(): (Reel & { note: string; savedAt: string })[] {
  const db = getDb();
  const rows = db.prepare(`
    SELECT r.*, sr.note, sr.saved_at
    FROM saved_reels sr
    JOIN reels r ON r.id = sr.reel_id
    WHERE sr.user_id = ?
    ORDER BY sr.saved_at DESC
  `).all(DEFAULT_USER) as any[];
  return rows.map((row: any) => ({ ...rowToReel(row), note: row.note, savedAt: row.saved_at }));
}

// ─── User Profile ─────────────────────────────────────────────────

export function getUserProfile() {
  const db = getDb();
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(DEFAULT_USER) as any;
  if (!user) return null;
  const reelCount = db.prepare("SELECT COUNT(*) as count FROM reels").get() as any;
  const interactionCount = db.prepare("SELECT COUNT(*) as count FROM reel_interactions WHERE user_id = ?").get(DEFAULT_USER) as any;
  const savedCount = db.prepare("SELECT COUNT(*) as count FROM saved_reels WHERE user_id = ?").get(DEFAULT_USER) as any;
  const feedbackCount = db.prepare("SELECT COUNT(*) as count FROM recommendation_feedback WHERE user_id = ?").get(DEFAULT_USER) as any;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatar_url,
    bio: user.bio,
    preferences: JSON.parse(user.preferences || "{}"),
    stats: {
      totalReels: reelCount?.count || 0,
      totalInteractions: interactionCount?.count || 0,
      savedReels: savedCount?.count || 0,
      feedbackGiven: feedbackCount?.count || 0
    },
    createdAt: user.created_at
  };
}

export function updateUserProfile(data: { name?: string; email?: string; bio?: string; avatarUrl?: string }) {
  const db = getDb();
  const sets: string[] = [];
  const params: any[] = [];
  if (data.name !== undefined) { sets.push("name = ?"); params.push(data.name); }
  if (data.email !== undefined) { sets.push("email = ?"); params.push(data.email); }
  if (data.bio !== undefined) { sets.push("bio = ?"); params.push(data.bio); }
  if (data.avatarUrl !== undefined) { sets.push("avatar_url = ?"); params.push(data.avatarUrl); }
  if (sets.length === 0) return getUserProfile();
  sets.push("updated_at = datetime('now')");
  params.push(DEFAULT_USER);
  db.prepare(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`).run(...params);
  return getUserProfile();
}

// ─── Feedback History ─────────────────────────────────────────────

export function getFeedbackHistory() {
  const db = getDb();
  const rows = db.prepare(`
    SELECT rf.*, r.recommended_topic, r.category as rec_category, r.detected_interest
    FROM recommendation_feedback rf
    LEFT JOIN recommendations r ON r.id = rf.recommendation_id
    WHERE rf.user_id = ?
    ORDER BY rf.timestamp DESC
  `).all(DEFAULT_USER) as any[];
  return rows.map((row: any) => ({
    id: row.id,
    recommendationId: row.recommendation_id,
    type: row.feedback_type,
    timestamp: row.timestamp,
    recommendedTopic: row.recommended_topic || "Unknown",
    category: row.rec_category || "Unknown",
    detectedInterest: row.detected_interest || "Unknown"
  }));
}

// ─── Analytics (real from DB) ─────────────────────────────────────

export function getAnalytics() {
  const db = getDb();
  const totalReels = (db.prepare("SELECT COUNT(*) as c FROM reels").get() as any)?.c || 0;
  const totalInteractions = (db.prepare("SELECT COUNT(*) as c FROM reel_interactions").get() as any)?.c || 0;
  const totalFeedback = (db.prepare("SELECT COUNT(*) as c FROM recommendation_feedback").get() as any)?.c || 0;
  const totalSaved = (db.prepare("SELECT COUNT(*) as c FROM saved_reels").get() as any)?.c || 0;

  const categoryBreakdown = db.prepare(`
    SELECT category, COUNT(*) as count FROM reels GROUP BY category ORDER BY count DESC
  `).all() as any[];

  const interactionBreakdown = db.prepare(`
    SELECT interaction_type, COUNT(*) as count FROM reel_interactions GROUP BY interaction_type
  `).all() as any[];

  const feedbackBreakdown = db.prepare(`
    SELECT feedback_type, COUNT(*) as count FROM recommendation_feedback GROUP BY feedback_type
  `).all() as any[];

  const avgWatchPercentage = (db.prepare("SELECT AVG(watch_percentage) as avg FROM reels").get() as any)?.avg || 0;
  const likedCount = (db.prepare("SELECT COUNT(*) as c FROM reels WHERE liked = 1").get() as any)?.c || 0;
  const savedCount = (db.prepare("SELECT COUNT(*) as c FROM reels WHERE saved = 1").get() as any)?.c || 0;

  const topRecommendations = db.prepare(`
    SELECT category, COUNT(*) as count FROM recommendations GROUP BY category ORDER BY count DESC LIMIT 5
  `).all() as any[];

  const positiveFeedback = feedbackBreakdown
    .filter((f: any) => ["relevant", "more_like"].includes(f.feedback_type))
    .reduce((sum: number, f: any) => sum + f.count, 0);
  const feedbackRate = totalFeedback > 0 ? Math.round((positiveFeedback / totalFeedback) * 100) : 0;

  return {
    overview: { totalReels, totalInteractions, totalFeedback, totalSaved, avgWatchPercentage: Math.round(avgWatchPercentage) },
    categoryBreakdown,
    interactionBreakdown,
    feedbackBreakdown,
    engagement: { likedCount, savedCount, likedRate: totalReels > 0 ? Math.round((likedCount / totalReels) * 100) : 0 },
    topRecommendationCategories: topRecommendations,
    computedMetrics: {
      topicRelevance: cachedProfiles.length > 0 ? Math.round(cachedProfiles[0].score * 100) : 0,
      interestAlignment: cachedProfiles.length > 1 ? Math.round(cachedProfiles.slice(0, 3).reduce((s, p) => s + p.score, 0) / 3 * 100) : 0,
      diversity: categoryBreakdown.length,
      educationalValue: Math.round((likedCount + savedCount) / Math.max(totalReels, 1) * 100),
      confidence: cachedProfiles.length > 0 ? Math.round(cachedProfiles[0].score * 100) : 0,
      userFeedbackRate: feedbackRate
    }
  };
}

// ─── Recommendation Filters ──────────────────────────────────────

export function getFilteredRecommendations(category?: string, difficulty?: string, confidence?: string): Recommendation[] {
  let filtered = [...cachedRecommendations];
  if (category) filtered = filtered.filter(r => r.category === category);
  if (difficulty) filtered = filtered.filter(r => r.difficulty === difficulty);
  if (confidence) filtered = filtered.filter(r => r.confidence === confidence);
  return filtered;
}

export function getRecommendationCategories(): string[] {
  return [...new Set(cachedRecommendations.map(r => r.category))];
}

// ─── Export Data ──────────────────────────────────────────────────

export function exportUserData() {
  return {
    user: getUserProfile(),
    reels: getReels(),
    interests: cachedProfiles,
    recommendations: cachedRecommendations,
    feedback: getFeedbackHistory(),
    savedReels: getSavedReels(),
    analytics: getAnalytics(),
    exportedAt: new Date().toISOString()
  };
}

function rowToReel(row: any): Reel {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    creator: row.creator,
    interactionType: row.interaction_type,
    watchPercentage: row.watch_percentage,
    liked: Boolean(row.liked),
    saved: Boolean(row.saved),
    shared: Boolean(row.shared),
    timestamp: row.timestamp,
    extractedTopics: JSON.parse(row.extracted_topics),
    inferredConcepts: JSON.parse(row.inferred_concepts)
  };
}
