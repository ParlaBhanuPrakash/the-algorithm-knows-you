import { Router } from "express";
import {
  getReels,
  analyzeReels,
  inferInterests,
  generateRecommendations,
  getInterests,
  getRecommendations,
  getHistory,
  processFeedback,
  resetDemo,
  loadDemoData,
  buildInterestGraph,
  createReel,
  updateReel,
  deleteReel,
  getReelById,
  searchReels,
  getReelCategories,
  recordInteraction,
  getInteractionStats,
  saveReel,
  unsaveReel,
  getSavedReels,
  getUserProfile,
  updateUserProfile,
  getFeedbackHistory,
  getAnalytics,
  getFilteredRecommendations,
  getRecommendationCategories,
  exportUserData
} from "../services/recommendation-service.js";

const router = Router();

// Health check
router.get("/health", (_req, res) => {
  res.json({ status: "ok", mode: process.env.AI_PROVIDER || "demo" });
});

// Get demo reels
router.get("/demo/reels", (_req, res) => {
  try {
    const reels = getReels();
    res.json({ reels, label: "Fictional Demo Data" });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to load reels", details: err.message });
  }
});

// Analyze reels
router.post("/analyze", async (_req, res) => {
  try {
    const analyses = await analyzeReels();
    res.json({ analyses });
  } catch (err: any) {
    res.status(500).json({ error: "Analysis failed", details: err.message });
  }
});

// Infer interests
router.post("/infer-interests", async (_req, res) => {
  try {
    const profiles = await inferInterests();
    res.json({ profiles });
  } catch (err: any) {
    res.status(500).json({ error: "Interest inference failed", details: err.message });
  }
});

// Get current interests
router.get("/interests", (_req, res) => {
  try {
    const profiles = getInterests();
    res.json({ profiles });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to get interests", details: err.message });
  }
});

// Get interest graph
router.get("/interest-graph", (_req, res) => {
  try {
    const profiles = getInterests();
    const graph = buildInterestGraph(profiles);
    res.json({ graph });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to build interest graph", details: err.message });
  }
});

// Get recommendations
router.get("/recommendations", (_req, res) => {
  try {
    const recs = getRecommendations();
    res.json({ recommendations: recs });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to get recommendations", details: err.message });
  }
});

// Generate recommendations
router.post("/recommendations/generate", async (_req, res) => {
  try {
    const recs = await generateRecommendations();
    res.json({ recommendations: recs });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to generate recommendations", details: err.message });
  }
});

// Submit feedback on a recommendation
router.post("/recommendations/:id/feedback", async (req, res) => {
  try {
    const { type } = req.body;
    if (!type) {
      res.status(400).json({ error: "Feedback type is required" });
      return;
    }
    const validTypes = ["relevant", "not_relevant", "too_easy", "too_difficult", "more_like", "less_like"];
    if (!validTypes.includes(type)) {
      res.status(400).json({ error: `Invalid feedback type. Must be one of: ${validTypes.join(", ")}` });
      return;
    }

    const result = await processFeedback({
      recommendationId: req.params.id,
      type,
      timestamp: new Date().toISOString()
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to process feedback", details: err.message });
  }
});

// Get history
router.get("/history", (_req, res) => {
  try {
    const history = getHistory();
    res.json({ history });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to get history", details: err.message });
  }
});

// Load demo data
router.post("/load-demo", async (_req, res) => {
  try {
    await loadDemoData();
    const reels = getReels();
    const analyses = await analyzeReels();
    const profiles = await inferInterests();
    const recs = await generateRecommendations();
    res.json({ reels, analyses, profiles, recommendations: recs, label: "Fictional Demo Data" });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to load demo", details: err.message });
  }
});

// Reset demo
router.post("/reset-demo", async (_req, res) => {
  try {
    await resetDemo();
    res.json({ status: "reset", message: "Demo data has been reset" });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to reset demo", details: err.message });
  }
});

// ─── Reel CRUD ────────────────────────────────────────────────────

router.post("/reels", (req, res) => {
  try {
    const reel = createReel(req.body);
    res.status(201).json({ reel });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to create reel", details: err.message });
  }
});

router.get("/reels/search", (req, res) => {
  try {
    const { q, category, page, limit } = req.query;
    const result = searchReels(
      (q as string) || "",
      (category as string) || undefined,
      parseInt(page as string) || 1,
      parseInt(limit as string) || 20
    );
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: "Search failed", details: err.message });
  }
});

router.get("/reels/categories", (_req, res) => {
  try {
    res.json({ categories: getReelCategories() });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to get categories", details: err.message });
  }
});

router.get("/reels/:id", (req, res) => {
  try {
    const reel = getReelById(req.params.id);
    if (!reel) { res.status(404).json({ error: "Reel not found" }); return; }
    res.json({ reel });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to get reel", details: err.message });
  }
});

router.put("/reels/:id", (req, res) => {
  try {
    const reel = updateReel(req.params.id, req.body);
    if (!reel) { res.status(404).json({ error: "Reel not found" }); return; }
    res.json({ reel });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to update reel", details: err.message });
  }
});

router.delete("/reels/:id", (req, res) => {
  try {
    const deleted = deleteReel(req.params.id);
    if (!deleted) { res.status(404).json({ error: "Reel not found" }); return; }
    res.json({ status: "deleted", id: req.params.id });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to delete reel", details: err.message });
  }
});

// ─── Interactions ─────────────────────────────────────────────────

router.post("/interactions", (req, res) => {
  try {
    const { reelId, type } = req.body;
    if (!reelId || !type) { res.status(400).json({ error: "reelId and type are required" }); return; }
    const validTypes = ["viewed", "liked", "saved", "shared"];
    if (!validTypes.includes(type)) { res.status(400).json({ error: `Invalid type. Must be one of: ${validTypes.join(", ")}` }); return; }
    const result = recordInteraction(reelId, type);
    res.status(201).json({ interaction: result });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to record interaction", details: err.message });
  }
});

router.get("/interactions/stats", (_req, res) => {
  try {
    res.json(getInteractionStats());
  } catch (err: any) {
    res.status(500).json({ error: "Failed to get stats", details: err.message });
  }
});

// ─── Saved Reels ─────────────────────────────────────────────────

router.post("/saved-reels", (req, res) => {
  try {
    const { reelId, note } = req.body;
    if (!reelId) { res.status(400).json({ error: "reelId is required" }); return; }
    res.json(saveReel(reelId, note || ""));
  } catch (err: any) {
    res.status(500).json({ error: "Failed to save reel", details: err.message });
  }
});

router.delete("/saved-reels/:reelId", (req, res) => {
  try {
    res.json(unsaveReel(req.params.reelId));
  } catch (err: any) {
    res.status(500).json({ error: "Failed to unsave reel", details: err.message });
  }
});

router.get("/saved-reels", (_req, res) => {
  try {
    res.json({ savedReels: getSavedReels() });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to get saved reels", details: err.message });
  }
});

// ─── User Profile ─────────────────────────────────────────────────

router.get("/profile", (_req, res) => {
  try {
    const profile = getUserProfile();
    if (!profile) { res.status(404).json({ error: "User not found" }); return; }
    res.json({ profile });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to get profile", details: err.message });
  }
});

router.put("/profile", (req, res) => {
  try {
    const profile = updateUserProfile(req.body);
    res.json({ profile });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to update profile", details: err.message });
  }
});

// ─── Feedback History ─────────────────────────────────────────────

router.get("/feedback/history", (_req, res) => {
  try {
    res.json({ feedback: getFeedbackHistory() });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to get feedback history", details: err.message });
  }
});

// ─── Analytics ────────────────────────────────────────────────────

router.get("/analytics", (_req, res) => {
  try {
    res.json(getAnalytics());
  } catch (err: any) {
    res.status(500).json({ error: "Failed to get analytics", details: err.message });
  }
});

// ─── Filtered Recommendations ─────────────────────────────────────

router.get("/recommendations/filtered", (req, res) => {
  try {
    const { category, difficulty, confidence } = req.query;
    const recs = getFilteredRecommendations(
      category as string | undefined,
      difficulty as string | undefined,
      confidence as string | undefined
    );
    res.json({ recommendations: recs, categories: getRecommendationCategories() });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to filter recommendations", details: err.message });
  }
});

// ─── Export ────────────────────────────────────────────────────────

router.get("/export", (_req, res) => {
  try {
    const data = exportUserData();
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Content-Disposition", "attachment; filename=algo-export.json");
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to export data", details: err.message });
  }
});

export default router;
