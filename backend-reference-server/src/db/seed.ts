import { getDb } from "./index.js";
import { DEMO_REELS, DEMO_USER } from "../../../shared/types/demo-data.js";

export function seedDemoData() {
  const db = getDb();

  // Clear existing data
  db.exec(`
    DELETE FROM recommendation_feedback;
    DELETE FROM recommendations;
    DELETE FROM interest_signals;
    DELETE FROM interest_profiles;
    DELETE FROM saved_reels;
    DELETE FROM reel_interactions;
    DELETE FROM reels;
    DELETE FROM users;
  `);

  // Insert demo user
  const insertUser = db.prepare(
    "INSERT INTO users (id, name, email) VALUES (?, ?, ?)"
  );
  insertUser.run(DEMO_USER.id, DEMO_USER.name, DEMO_USER.email);

  // Insert demo reels
  const insertReel = db.prepare(`
    INSERT INTO reels (id, title, description, category, creator, interaction_type, watch_percentage, liked, saved, shared, timestamp, extracted_topics, inferred_concepts)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertInteraction = db.prepare(`
    INSERT INTO reel_interactions (user_id, reel_id, interaction_type)
    VALUES (?, ?, ?)
  `);

  for (const reel of DEMO_REELS) {
    insertReel.run(
      reel.id,
      reel.title,
      reel.description,
      reel.category,
      reel.creator,
      reel.interactionType,
      reel.watchPercentage,
      reel.liked ? 1 : 0,
      reel.saved ? 1 : 0,
      reel.shared ? 1 : 0,
      reel.timestamp,
      JSON.stringify(reel.extractedTopics),
      JSON.stringify(reel.inferredConcepts)
    );

    insertInteraction.run(DEMO_USER.id, reel.id, reel.interactionType);
  }

  console.log("Demo data seeded successfully.");
}

// Run directly
if (process.argv[1]?.endsWith("seed.ts") || process.argv[1]?.endsWith("seed")) {
  seedDemoData();
  process.exit(0);
}
