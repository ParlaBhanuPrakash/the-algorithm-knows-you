import { useState, useEffect } from "react";
import { Bookmark, Loader2, Trash2, ExternalLink, MessageSquare } from "lucide-react";
import { api } from "../services/api";

interface SavedReel {
  id: string;
  title: string;
  description: string;
  category: string;
  creator: string;
  watchPercentage: number;
  liked: boolean;
  saved: boolean;
  shared: boolean;
  timestamp: string;
  extractedTopics: string[];
  inferredConcepts: string[];
  note: string;
  savedAt: string;
}

export default function SavedContent() {
  const [savedReels, setSavedReels] = useState<SavedReel[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");

  useEffect(() => { loadSaved(); }, []);

  async function loadSaved() {
    setLoading(true);
    try {
      const res = await api.getSavedReels();
      setSavedReels(res.savedReels || []);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  async function handleUnsave(reelId: string) {
    try {
      await api.unsaveReel(reelId);
      setSavedReels(prev => prev.filter(r => r.id !== reelId));
    } catch (e) {
      console.error(e);
    }
  }

  async function handleSaveNote(reelId: string) {
    try {
      await api.saveReel(reelId, noteText);
      setSavedReels(prev => prev.map(r => r.id === reelId ? { ...r, note: noteText } : r));
      setEditingNote(null);
    } catch (e) {
      console.error(e);
    }
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-accent-blue" />
        <p className="text-gray-400">Loading saved content...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Bookmark className="w-6 h-6 text-accent-blue" /> Saved Content
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Reels you've bookmarked for later. Add notes to remember why you saved them.
        </p>
      </div>

      {savedReels.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Bookmark className="w-12 h-12 mx-auto mb-4 text-gray-600" />
          <p className="text-gray-400 mb-2">No saved reels yet</p>
          <p className="text-xs text-gray-500">Save reels from the Analyzer or Reel Manager to see them here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {savedReels.map(reel => (
            <div key={reel.id} className="glass-card p-5">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium text-white">{reel.title}</h3>
                    <span className="px-2 py-0.5 text-xs rounded-full bg-accent-purple/20 text-accent-purple">
                      {reel.category}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 line-clamp-2">{reel.description}</p>
                </div>
                <button
                  onClick={() => handleUnsave(reel.id)}
                  className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors shrink-0"
                  title="Remove from saved"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mb-3">
                {(reel.extractedTopics || []).map(topic => (
                  <span key={topic} className="px-2 py-0.5 text-xs rounded-full bg-dark-600 text-gray-300">
                    {topic}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center gap-3">
                  <span>@{reel.creator}</span>
                  <span>Saved {formatDate(reel.savedAt)}</span>
                </div>
                <button
                  onClick={() => { setEditingNote(reel.id); setNoteText(reel.note || ""); }}
                  className="flex items-center gap-1 text-accent-blue hover:text-accent-blue/80 transition-colors"
                >
                  <MessageSquare className="w-3 h-3" />
                  {reel.note ? "Edit Note" : "Add Note"}
                </button>
              </div>

              {reel.note && editingNote !== reel.id && (
                <div className="mt-3 px-3 py-2 bg-dark-600/50 rounded-lg text-xs text-gray-300 italic">
                  "{reel.note}"
                </div>
              )}

              {editingNote === reel.id && (
                <div className="mt-3 flex gap-2">
                  <input
                    value={noteText}
                    onChange={e => setNoteText(e.target.value)}
                    placeholder="Why did you save this?"
                    className="flex-1 px-3 py-2 bg-dark-700 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-accent-blue/50"
                    autoFocus
                  />
                  <button onClick={() => handleSaveNote(reel.id)} className="px-3 py-2 bg-accent-blue rounded-lg text-sm text-white hover:bg-accent-blue/80">
                    Save
                  </button>
                  <button onClick={() => setEditingNote(null)} className="px-3 py-2 bg-white/5 rounded-lg text-sm text-gray-400 hover:bg-white/10">
                    Cancel
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
