import { useState, useEffect } from "react";
import { History as HistoryIcon, Loader2 } from "lucide-react";
import { api } from "../services/api";
import type { HistoryEntry } from "../types";

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      await api.loadDemo();
      const res = await api.getHistory();
      setHistory(res.history);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-accent-blue" />
        <p className="text-gray-400">Loading history...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
        <HistoryIcon className="w-6 h-6 text-accent-blue" /> Interest Evolution
      </h1>
      <p className="text-sm text-gray-400 mb-8">Timeline of interactions and evolving interests</p>

      {history.length === 0 ? (
        <div className="glass-card p-8 text-center text-gray-400">
          No interaction history available.
        </div>
      ) : (
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-accent-blue via-accent-purple to-transparent" />

          <div className="space-y-6">
            {history.map((entry, idx) => (
              <div key={entry.reel.id} className="relative pl-16">
                {/* Timeline dot */}
                <div className="absolute left-4 top-4 w-4 h-4 rounded-full bg-accent-blue/30 border-2 border-accent-blue" />

                <div className="glass-card p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs text-accent-blue font-medium">Day {entry.day}</span>
                    <span className="text-xs text-gray-500">{new Date(entry.date).toLocaleDateString()}</span>
                  </div>
                  <h3 className="font-semibold text-sm mb-1">{entry.reel.title}</h3>
                  <p className="text-xs text-gray-400 mb-2">{entry.reel.category} • @{entry.reel.creator}</p>
                  {entry.analysis && (
                    <div className="bg-white/5 rounded-lg p-3 mt-2">
                      <p className="text-xs text-gray-300">
                        <span className="text-accent-blue font-medium">Detected:</span> {entry.analysis.primaryTopic}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">{entry.analysis.context}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 glass-card p-5 border border-accent-blue/20">
            <p className="text-sm text-gray-300">
              Based on recent interactions, there appears to be an increasing interest in{" "}
              <span className="text-accent-blue font-medium">software engineering</span>.
            </p>
            <p className="text-xs text-gray-500 mt-2 italic">
              Recent interactions suggest increasing interest in software engineering. This is a possible emerging interest based on the content pattern observed.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
