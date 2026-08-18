import { useState, useEffect } from "react";
import { BarChart3, Loader2, TrendingUp, Film, MousePointer, MessageSquare, Bookmark, Percent } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from "recharts";
import { api } from "../services/api";

const COLORS = ["#3b82f6", "#8b5cf6", "#06b6d4", "#f59e0b", "#ef4444", "#10b981", "#f97316", "#ec4899"];

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        await api.loadDemo();
        const analytics = await api.getAnalytics();
        setData(analytics);
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-accent-blue" />
        <p className="text-gray-400">Computing analytics from database...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-600" />
        <p className="text-gray-400">Failed to load analytics data.</p>
      </div>
    );
  }

  const overview = data.overview || {};
  const metrics = data.computedMetrics || {};

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-accent-blue" /> Analytics Dashboard
        </h1>
        <p className="text-sm text-gray-400 mt-1">Real-time metrics computed from the database</p>
      </div>

      {/* Overview cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
        {[
          { icon: Film, label: "Total Reels", value: overview.totalReels, color: "text-blue-400" },
          { icon: MousePointer, label: "Interactions", value: overview.totalInteractions, color: "text-purple-400" },
          { icon: MessageSquare, label: "Feedback", value: overview.totalFeedback, color: "text-green-400" },
          { icon: Bookmark, label: "Saved", value: overview.totalSaved, color: "text-yellow-400" },
          { icon: Percent, label: "Avg Watch %", value: `${overview.avgWatchPercentage}%`, color: "text-cyan-400" },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="glass-card p-4 text-center">
            <Icon className={`w-5 h-5 mx-auto mb-2 ${color}`} />
            <div className="text-2xl font-bold text-white">{value ?? 0}</div>
            <div className="text-xs text-gray-400">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Category breakdown */}
        <div className="glass-card p-6">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-accent-blue" /> Reels by Category
          </h2>
          {(data.categoryBreakdown || []).length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data.categoryBreakdown} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" tick={{ fill: "#9ca3af", fontSize: 11 }} />
                <YAxis dataKey="category" type="category" tick={{ fill: "#9ca3af", fontSize: 11 }} width={120} />
                <Tooltip
                  contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                  labelStyle={{ color: "#e2e8f0" }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-500 text-center py-8">No category data</p>
          )}
        </div>

        {/* Interaction breakdown */}
        <div className="glass-card p-6">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <MousePointer className="w-4 h-4 text-accent-purple" /> Interaction Types
          </h2>
          {(data.interactionBreakdown || []).length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={data.interactionBreakdown.map((d: any) => ({ name: d.interaction_type, value: d.count }))}
                  cx="50%" cy="50%" outerRadius={90} innerRadius={50}
                  dataKey="value" label={({ name, value }: any) => `${name}: ${value}`}
                >
                  {data.interactionBreakdown.map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-500 text-center py-8">No interaction data yet</p>
          )}
        </div>
      </div>

      {/* Computed metrics */}
      <div className="glass-card p-6 mb-8">
        <h2 className="font-semibold mb-4">System Performance Metrics</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { label: "Topic Relevance", value: metrics.topicRelevance, desc: "Interest-to-reel match quality" },
            { label: "Interest Alignment", value: metrics.interestAlignment, desc: "Cross-interest coherence" },
            { label: "Diversity", value: metrics.diversity, desc: "Unique categories explored" },
            { label: "Educational Value", value: metrics.educationalValue, desc: "Learning-oriented content ratio" },
            { label: "Confidence", value: metrics.confidence, desc: "Inference confidence score" },
            { label: "Feedback Rate", value: metrics.userFeedbackRate, desc: "Positive feedback percentage" },
          ].map(({ label, value, desc }) => (
            <div key={label} className="bg-dark-600/50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-300">{label}</span>
                <span className="text-lg font-bold text-accent-blue">{value ?? 0}{typeof value === "number" && label !== "Diversity" ? "%" : ""}</span>
              </div>
              <div className="w-full bg-dark-800 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-accent-blue to-accent-purple h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(value || 0, 100)}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Engagement and Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="font-semibold mb-4">Engagement Stats</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-300">Liked Reels</span>
              <span className="font-semibold text-white">{data.engagement?.likedCount || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-300">Saved Reels</span>
              <span className="font-semibold text-white">{data.engagement?.savedCount || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-300">Like Rate</span>
              <span className="font-semibold text-white">{data.engagement?.likedRate || 0}%</span>
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="font-semibold mb-4">Feedback Breakdown</h2>
          {(data.feedbackBreakdown || []).length > 0 ? (
            <div className="space-y-3">
              {data.feedbackBreakdown.map((f: any) => (
                <div key={f.feedback_type} className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-28 capitalize">{f.feedback_type.replace("_", " ")}</span>
                  <div className="flex-1 bg-dark-800 rounded-full h-3">
                    <div
                      className="bg-accent-purple h-3 rounded-full"
                      style={{ width: `${(f.count / Math.max(data.overview.totalFeedback, 1)) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-white w-8 text-right">{f.count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 text-center py-4">No feedback yet. Submit feedback on recommendations to see stats.</p>
          )}
        </div>
      </div>

      {/* Top recommendation categories */}
      {(data.topRecommendationCategories || []).length > 0 && (
        <div className="glass-card p-6 mt-6">
          <h2 className="font-semibold mb-4">Top Recommendation Categories</h2>
          <div className="flex flex-wrap gap-3">
            {data.topRecommendationCategories.map((c: any, i: number) => (
              <div key={c.category} className="flex items-center gap-2 px-4 py-2 bg-dark-600/50 rounded-xl">
                <span className="text-xs font-bold" style={{ color: COLORS[i % COLORS.length] }}>#{i + 1}</span>
                <span className="text-sm text-white">{c.category}</span>
                <span className="text-xs text-gray-400">({c.count})</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
