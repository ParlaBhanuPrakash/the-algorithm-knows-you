import { useState, useEffect } from "react";
import { Lightbulb, Loader2, ThumbsUp, ThumbsDown, X, HelpCircle, Bookmark, ExternalLink } from "lucide-react";
import { api } from "../services/api";
import type { Recommendation } from "../types";

export default function Recommendations() {
  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [explaining, setExplaining] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      await api.loadDemo();
      const res = await api.getRecommendations();
      setRecs(res.recommendations);
      const saved = await api.getSavedReels();
      setSavedIds(saved.savedReels.map((r:any)=>r.id));
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  async function saveRecommendation(rec: Recommendation){if(!rec.currentReelId)return;await api.saveReel(rec.currentReelId);setSavedIds(prev=>prev.includes(rec.currentReelId)?prev:[...prev,rec.currentReelId]);setFeedbackMsg("Saved to your personal collection.");setTimeout(()=>setFeedbackMsg(""),2500)}
  function openRecommendation(rec:any){const source=rec.sourceUrl||rec.url;if(source)window.open(source,"_blank","noopener,noreferrer");else window.location.hash="#/reel-manager"}

  async function submitFeedback(recId: string, type: string) {
    try {
      const result = await api.submitFeedback(recId, type);
      setRecs(result.recommendations);
      setFeedbackMsg("Interest profile updated.");
      setTimeout(() => setFeedbackMsg(""), 3000);
    } catch (e) {
      console.error(e);
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-accent-blue" />
        <p className="text-gray-400">Generating recommendations...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
        <Lightbulb className="w-6 h-6 text-accent-blue" /> Recommendations
      </h1>
      <p className="text-sm text-gray-400 mb-2">Technology content recommended based on your inferred interests</p>
      {feedbackMsg && <p className="text-sm text-green-400 mb-4">{feedbackMsg}</p>}

      {recs.length === 0 ? (
        <div className="glass-card p-8 text-center text-gray-400">
          No recommendations available yet. Run the demo first.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {recs.map(rec => (
            <div key={rec.id} className="glass-card p-6">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-base">{rec.recommendedTopic}</h3>
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="text-xs px-2 py-0.5 bg-accent-blue/20 text-accent-blue rounded-full">{rec.category}</span>
                <span className="text-xs px-2 py-0.5 bg-accent-purple/20 text-accent-purple rounded-full">{rec.difficulty}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  rec.confidence === "High" ? "bg-green-500/20 text-green-400" :
                  rec.confidence === "Medium" ? "bg-yellow-500/20 text-yellow-400" :
                  "bg-gray-500/20 text-gray-400"
                }`}>{rec.confidence}</span>
              </div>
              <p className="text-sm text-gray-300 mb-2">{rec.reason}</p>
              <p className="text-xs text-gray-500 mb-3"><span className="font-medium">Connection:</span> {rec.connection}</p>
              <p className="text-xs text-gray-500 mb-4"><span className="font-medium">Educational Value:</span> {rec.educationalValue}</p>

              <div className="flex flex-wrap gap-2">
                <button onClick={()=>openRecommendation(rec)} className="px-3 py-1.5 text-xs bg-accent-blue/20 text-accent-blue rounded-lg hover:bg-accent-blue/30 transition flex items-center gap-1">{rec.sourceUrl?<ExternalLink className="w-3 h-3"/>:null}{rec.sourceUrl?"Watch Reel":"Open Reels"}</button>
                <button onClick={()=>saveRecommendation(rec)} className={`px-3 py-1.5 text-xs rounded-lg transition flex items-center gap-1 ${savedIds.includes(rec.currentReelId)?"bg-yellow-500/20 text-yellow-300":"bg-white/5 text-gray-300 hover:bg-white/10"}`}><Bookmark className="w-3 h-3"/>{savedIds.includes(rec.currentReelId)?"Saved":"Save"}</button>
                <button onClick={() => submitFeedback(rec.id, "not_relevant")} className="px-3 py-1.5 text-xs bg-white/5 text-gray-300 rounded-lg hover:bg-white/10 transition flex items-center gap-1">
                  <X className="w-3 h-3" /> Not Interested
                </button>
                <button onClick={() => setExplaining(explaining === rec.id ? null : rec.id)} className="px-3 py-1.5 text-xs bg-white/5 text-gray-300 rounded-lg hover:bg-white/10 transition flex items-center gap-1">
                  <HelpCircle className="w-3 h-3" /> Why?
                </button>
              </div>

              {/* Feedback buttons */}
              <div className="flex gap-2 mt-3 pt-3 border-t border-white/5">
                <button onClick={() => submitFeedback(rec.id, "relevant")} className="flex-1 px-2 py-1.5 text-xs bg-green-500/10 text-green-400 rounded-lg hover:bg-green-500/20 transition flex items-center justify-center gap-1">
                  <ThumbsUp className="w-3 h-3" /> Relevant
                </button>
                <button onClick={() => submitFeedback(rec.id, "more_like")} className="flex-1 px-2 py-1.5 text-xs bg-accent-blue/10 text-accent-blue rounded-lg hover:bg-accent-blue/20 transition">
                  More Like This
                </button>
                <button onClick={() => submitFeedback(rec.id, "less_like")} className="flex-1 px-2 py-1.5 text-xs bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition">
                  Less Like This
                </button>
                <button onClick={() => submitFeedback(rec.id, "too_easy")} className="flex-1 px-2 py-1.5 text-xs bg-white/5 text-gray-400 rounded-lg hover:bg-white/10 transition">
                  Too Easy
                </button>
                <button onClick={() => submitFeedback(rec.id, "too_difficult")} className="flex-1 px-2 py-1.5 text-xs bg-white/5 text-gray-400 rounded-lg hover:bg-white/10 transition">
                  Too Difficult
                </button>
              </div>

              {/* Explanation modal */}
              {explaining === rec.id && (
                <div className="mt-4 p-4 bg-dark-700 rounded-xl border border-white/10">
                  <h4 className="font-semibold text-sm mb-2">Why am I seeing this?</h4>
                  <p className="text-xs text-gray-300 mb-2">{rec.reason}</p>
                  <p className="text-xs text-gray-400">
                    <span className="font-medium text-gray-300">Evidence:</span> Detected interest in "{rec.detectedInterest}" from multiple reel interactions.
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    <span className="font-medium text-gray-300">Conclusion:</span> {rec.detectedInterest} appears to be a strong current interest, and this recommendation connects to that area.
                  </p>
                  <p className="text-xs text-gray-500 mt-2 italic">Why this content is considered useful: {rec.educationalValue}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
