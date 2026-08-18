import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { BarChart3, TrendingUp, Loader2, RefreshCw } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { api } from "../services/api";
import type { InterestProfile, Recommendation } from "../types";

const COLORS = ["#3b82f6", "#8b5cf6", "#06b6d4", "#f59e0b", "#ef4444", "#10b981"];

export default function Dashboard() {
  const [profiles, setProfiles] = useState<InterestProfile[]>([]);
  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      const demoResult = await api.loadDemo();
      setProfiles(demoResult.profiles);
      setRecs(demoResult.recommendations);
    } catch {
      try {
        const [pRes, rRes] = await Promise.all([api.getInterests(), api.getRecommendations()]);
        setProfiles(pRes.profiles);
        setRecs(rRes.recommendations);
      } catch {
        // Empty state
      }
    }
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-accent-blue" />
        <p className="text-gray-400">Loading demo data...</p>
      </div>
    );
  }

  const chartData = profiles.map((p, i) => ({ name: p.name, value: Math.round(p.score * 100), fill: COLORS[i % COLORS.length] }));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <button onClick={loadData} className="btn-secondary flex items-center gap-2 text-sm">
          <RefreshCw className="w-4 h-4" /> Reload Demo
        </button>
      </div>

      {/* Interest Profile */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-accent-blue" /> Your Interest Profile
        </h2>
        {profiles.length === 0 ? (
          <div className="glass-card p-8 text-center text-gray-400">
            No strong technology interest detected yet. Load the demo to see results.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {profiles.slice(0, 6).map((p) => (
              <div key={p.id} className="glass-card p-5">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold">{p.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    p.confidence === "High" ? "bg-green-500/20 text-green-400" :
                    p.confidence === "Medium" ? "bg-yellow-500/20 text-yellow-400" :
                    "bg-gray-500/20 text-gray-400"
                  }`}>{p.confidence}</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-2 mb-2">
                  <div className="h-2 rounded-full bg-gradient-to-r from-accent-blue to-accent-purple" style={{ width: `${p.score * 100}%` }} />
                </div>
                <p className="text-xs text-gray-400">Score: {Math.round(p.score * 100)}%</p>
                {p.subInterests.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {p.subInterests.slice(0, 4).map(s => (
                      <span key={s} className="text-xs px-2 py-0.5 bg-white/5 rounded-full text-gray-300">{s}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Charts */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-accent-purple" /> Content Distribution
        </h2>
        <div className="glass-card p-6">
          {chartData.length > 0 ? (
            <div className="flex flex-col sm:flex-row items-center gap-8">
              <div className="w-full sm:w-1/2 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={chartData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name }) => name}>
                      {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full sm:w-1/2 space-y-2">
                {chartData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-sm">{d.name}</span>
                    <span className="text-xs text-gray-400 ml-auto">{d.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">No data available</p>
          )}
        </div>
      </section>

      {/* Recent Recommendations */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4">Recent Recommendations</h2>
        {recs.length === 0 ? (
          <p className="text-gray-400">No recommendations yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recs.slice(0, 4).map(rec => (
              <div key={rec.id} className="glass-card p-5">
                <h3 className="font-semibold text-sm mb-1">{rec.recommendedTopic}</h3>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs px-2 py-0.5 bg-accent-blue/20 text-accent-blue rounded-full">{rec.category}</span>
                  <span className="text-xs px-2 py-0.5 bg-accent-purple/20 text-accent-purple rounded-full">{rec.difficulty}</span>
                </div>
                <p className="text-xs text-gray-400">{rec.reason}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Learning Momentum */}
      <section>
        <h2 className="text-lg font-semibold mb-4">Learning Momentum</h2>
        <div className="glass-card p-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold gradient-text">{profiles.length}</p>
              <p className="text-xs text-gray-400">Topics Explored</p>
            </div>
            <div>
              <p className="text-2xl font-bold gradient-text">{recs.length}</p>
              <p className="text-xs text-gray-400">Recommendations</p>
            </div>
            <div>
              <p className="text-2xl font-bold gradient-text">{profiles.filter(p => p.confidence === "High").length}</p>
              <p className="text-xs text-gray-400">Strong Interests</p>
            </div>
            <div>
              <p className="text-2xl font-bold gradient-text">Demo</p>
              <p className="text-xs text-gray-400">Analytics</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 text-center mt-4">Demo Analytics — Values derived from fictional demo data</p>
        </div>
      </section>
    </div>
  );
}
