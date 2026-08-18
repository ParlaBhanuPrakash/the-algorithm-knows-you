import { HelpCircle, ArrowRight } from "lucide-react";

const pipeline = [
  "Reel Interaction",
  "Semantic Analysis",
  "Context Extraction",
  "Cross-Reel Relationship Detection",
  "Interest Profile",
  "Recommendation",
  "Explanation",
  "Feedback",
  "Profile Update"
];

export default function HowItWorks() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
        <HelpCircle className="w-6 h-6 text-accent-blue" /> How It Works
      </h1>
      <p className="text-sm text-gray-400 mb-8">The complete pipeline from scrolling to learning</p>

      {/* Pipeline */}
      <div className="glass-card p-8 mb-8">
        <h2 className="font-semibold mb-6">Processing Pipeline</h2>
        <div className="flex flex-col items-center gap-2">
          {pipeline.map((step, i, arr) => (
            <div key={step} className="flex flex-col items-center">
              <div className="flex items-center gap-3 bg-white/5 rounded-lg px-4 py-2">
                <span className="w-6 h-6 rounded-full bg-accent-blue/20 flex items-center justify-center text-accent-blue text-xs font-bold">{i + 1}</span>
                <span className="text-sm">{step}</span>
              </div>
              {i < arr.length - 1 && <ArrowRight className="w-4 h-4 text-gray-600 my-1 rotate-90" />}
            </div>
          ))}
        </div>
      </div>

      {/* Comparison */}
      <div className="glass-card p-8">
        <h2 className="font-semibold mb-6">Keyword Matching vs. Contextual Inference</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-red-400 mb-3">Keyword Matching</h3>
            <div className="bg-white/5 rounded-lg p-4 text-sm">
              <p className="text-gray-300">Java → <span className="text-red-300">Java</span></p>
              <p className="text-xs text-gray-500 mt-2">Maps surface topics directly to the same keyword. No cross-content reasoning.</p>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-medium text-accent-blue mb-3">Contextual Inference</h3>
            <div className="bg-white/5 rounded-lg p-4 text-sm space-y-2">
              <p className="text-gray-300">Java + Coding Interviews + Developer Lifestyle + Laptop</p>
              <div className="flex justify-center"><ArrowRight className="w-4 h-4 text-accent-blue rotate-90" /></div>
              <p className="text-accent-blue font-semibold">Software Engineering</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {["Programming", "Developer Career", "Technical Interviews", "Developer Hardware"].map(s => (
                  <span key={s} className="px-2 py-0.5 bg-accent-purple/10 text-accent-purple text-xs rounded-full">{s}</span>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">Uses cross-reel signals, interaction strength, and context similarity to infer deeper interests.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
