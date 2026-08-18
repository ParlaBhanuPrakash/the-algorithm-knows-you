import { BarChart3 } from "lucide-react";

const metrics = [
  { name: "Topic Relevance", value: 82, desc: "How well recommendations match inferred interests" },
  { name: "Interest Alignment", value: 76, desc: "Cross-interest coherence in recommendations" },
  { name: "Diversity", value: 68, desc: "Breadth of recommended categories" },
  { name: "Educational Value", value: 85, desc: "Quality of learning-oriented recommendations" },
  { name: "Confidence", value: 71, desc: "System confidence in interest inference" },
  { name: "User Feedback", value: 78, desc: "Simulated positive feedback rate" },
];

export default function Evaluation() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
        <BarChart3 className="w-6 h-6 text-accent-blue" /> Evaluation
      </h1>
      <p className="text-sm text-gray-400 mb-8">Demo recommendation quality metrics</p>

      <div className="glass-card p-6 mb-6 border border-yellow-500/20 bg-yellow-500/5">
        <p className="text-sm text-yellow-200">
          Evaluation metrics require a labeled dataset and user study. Current values are demo outputs and are not validated accuracy measurements.
        </p>
      </div>

      <div className="space-y-4">
        {metrics.map(m => (
          <div key={m.name} className="glass-card p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-sm">{m.name}</h3>
              <span className="text-accent-blue font-bold">{m.value}%</span>
            </div>
            <div className="w-full bg-white/5 rounded-full h-2 mb-2">
              <div className="h-2 rounded-full bg-gradient-to-r from-accent-blue to-accent-purple transition-all" style={{ width: `${m.value}%` }} />
            </div>
            <p className="text-xs text-gray-400">{m.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
