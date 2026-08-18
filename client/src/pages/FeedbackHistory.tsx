import { useState, useEffect } from "react";
import { MessageSquare, Loader2, ThumbsUp, ThumbsDown, ArrowUpCircle, ArrowDownCircle, ChevronUp, ChevronDown } from "lucide-react";
import { api } from "../services/api";

interface FeedbackItem {
  id: number;
  recommendationId: string;
  type: string;
  timestamp: string;
  recommendedTopic: string;
  category: string;
  detectedInterest: string;
}

const feedbackIcons: Record<string, { icon: any; color: string; label: string }> = {
  relevant: { icon: ThumbsUp, color: "text-green-400", label: "Relevant" },
  not_relevant: { icon: ThumbsDown, color: "text-red-400", label: "Not Relevant" },
  more_like: { icon: ArrowUpCircle, color: "text-blue-400", label: "More Like This" },
  less_like: { icon: ArrowDownCircle, color: "text-orange-400", label: "Less Like This" },
  too_easy: { icon: ChevronDown, color: "text-yellow-400", label: "Too Easy" },
  too_difficult: { icon: ChevronUp, color: "text-purple-400", label: "Too Difficult" },
};

export default function FeedbackHistory() {
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      await api.loadDemo();
      const res = await api.getFeedbackHistory();
      setFeedback(res.feedback || []);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleString("en-US", {
      month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
    });
  }

  // Group feedback by date
  const grouped = feedback.reduce((acc, item) => {
    const date = new Date(item.timestamp).toLocaleDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(item);
    return acc;
  }, {} as Record<string, FeedbackItem[]>);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-accent-blue" />
        <p className="text-gray-400">Loading feedback history...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-accent-blue" /> Feedback History
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Your feedback on recommendations helps the algorithm learn your preferences
        </p>
      </div>

      {/* Summary */}
      {feedback.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-8">
          {Object.entries(feedbackIcons).map(([key, { icon: Icon, color, label }]) => {
            const count = feedback.filter(f => f.type === key).length;
            return (
              <div key={key} className="glass-card p-3 text-center">
                <Icon className={`w-4 h-4 mx-auto mb-1 ${color}`} />
                <div className="text-lg font-bold text-white">{count}</div>
                <div className="text-xs text-gray-400">{label}</div>
              </div>
            );
          })}
        </div>
      )}

      {feedback.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-600" />
          <p className="text-gray-400 mb-2">No feedback yet</p>
          <p className="text-xs text-gray-500">
            Submit feedback on recommendations from the Recommendations page to see your history here.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([date, items]) => (
            <div key={date}>
              <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">{date}</h3>
              <div className="space-y-2">
                {items.map(item => {
                  const meta = feedbackIcons[item.type] || { icon: MessageSquare, color: "text-gray-400", label: item.type };
                  const Icon = meta.icon;
                  return (
                    <div key={item.id} className="glass-card p-4 flex items-center gap-4">
                      <div className={`p-2 rounded-lg bg-dark-600 ${meta.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-white">{meta.label}</span>
                          <span className="text-xs text-gray-500">on</span>
                          <span className="text-sm text-accent-blue truncate">{item.recommendedTopic}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <span>Category: {item.category}</span>
                          <span>Interest: {item.detectedInterest}</span>
                          <span>{formatDate(item.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
