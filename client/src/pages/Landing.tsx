import { Link } from "react-router-dom";
import { Brain, ArrowRight, Eye, Cpu, Link2, Lightbulb, GraduationCap } from "lucide-react";

const steps = [
  { icon: Eye, label: "Analyze", desc: "Examine Reel interactions and content" },
  { icon: Cpu, label: "Understand", desc: "Extract semantic context and intent" },
  { icon: Link2, label: "Connect", desc: "Detect cross-Reel relationships" },
  { icon: Lightbulb, label: "Recommend", desc: "Generate technology recommendations" },
  { icon: GraduationCap, label: "Learn", desc: "Discover useful content to explore" },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-accent-blue/5 via-transparent to-transparent" />
        <div className="max-w-6xl mx-auto px-4 pt-24 pb-20 sm:pt-32 sm:pb-28 relative">
          <div className="text-center max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-2 mb-6">
              <Brain className="w-8 h-8 text-accent-blue" />
              <span className="text-sm font-medium text-accent-blue uppercase tracking-wider">AI Recommendation Engine</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              The Algorithm Knows You{" "}
              <span className="gradient-text">Too Well</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
              Your scrolling habits reveal more than you think. We turn those hidden interests into technology content worth watching.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/analyzer" className="btn-primary flex items-center gap-2">
                Analyze My Reels <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/dashboard" className="btn-secondary">
                Try Demo
              </Link>
            </div>
          </div>

          {/* Animated pipeline */}
          <div className="mt-20 max-w-2xl mx-auto">
            <div className="glass-card p-8">
              <div className="flex flex-col items-center gap-4">
                {["Reel Interactions", "AI Understanding", "Interest Discovery", "Smart Recommendations"].map((step, i, arr) => (
                  <div key={step} className="w-full flex flex-col items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-accent-blue/20 flex items-center justify-center text-accent-blue text-sm font-bold">
                        {i + 1}
                      </div>
                      <span className="text-white font-medium">{step}</span>
                    </div>
                    {i < arr.length - 1 && (
                      <div className="w-px h-6 bg-gradient-to-b from-accent-blue/50 to-accent-purple/50 my-1" />
                    )}
                  </div>
                ))}
              </div>
              <p className="text-center text-sm text-gray-500 mt-6">
                Not keyword matching. Context-aware interest inference.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-dark-800/50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">How It Works</h2>
          <p className="text-gray-400 text-center mb-12">Five steps from scrolling to learning</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {steps.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="glass-card p-6 text-center">
                <Icon className="w-8 h-8 mx-auto mb-3 text-accent-blue" />
                <h3 className="font-semibold mb-1">{label}</h3>
                <p className="text-xs text-gray-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Difference */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">The Difference</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Weak Algorithm */}
            <div className="glass-card p-8 border-red-500/20">
              <h3 className="text-lg font-semibold text-red-400 mb-4">Weak Algorithm</h3>
              <div className="space-y-3 text-sm">
                <div className="bg-white/5 rounded-lg p-3">Java meme</div>
                <div className="flex justify-center"><ArrowRight className="w-4 h-4 text-gray-500 rotate-90" /></div>
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-red-300">Java</div>
              </div>
              <p className="text-xs text-gray-500 mt-4">Simple keyword matching produces narrow, surface-level results.</p>
            </div>

            {/* Our Agent */}
            <div className="glass-card p-8 border-accent-blue/20">
              <h3 className="text-lg font-semibold text-accent-blue mb-4">Our Agent</h3>
              <div className="space-y-3 text-sm">
                <div className="space-y-1">
                  <div className="bg-white/5 rounded-lg p-2">Java meme</div>
                  <div className="bg-white/5 rounded-lg p-2">Software Engineer lifestyle</div>
                  <div className="bg-white/5 rounded-lg p-2">Coding interview</div>
                  <div className="bg-white/5 rounded-lg p-2">Laptop comparison</div>
                </div>
                <div className="flex justify-center"><ArrowRight className="w-4 h-4 text-gray-500 rotate-90" /></div>
                <div className="bg-accent-blue/10 border border-accent-blue/20 rounded-lg p-3 text-accent-blue font-semibold">
                  Software Engineering
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {["Programming", "Developer Career", "Technical Interviews", "Developer Hardware"].map(s => (
                    <span key={s} className="px-2 py-1 text-xs bg-accent-purple/10 border border-accent-purple/20 rounded-lg text-accent-purple">{s}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Test Case */}
      <section className="py-20 bg-dark-800/50">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">Can the Algorithm See Beyond Keywords?</h2>
          <p className="text-gray-400 text-center mb-12">A demonstration of contextual inference</p>
          <div className="glass-card p-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {["Java Meme", "Dev Lifestyle", "Coding Interview", "Laptop Comparison"].map(t => (
                <div key={t} className="bg-white/5 rounded-lg p-3 text-center text-sm">{t}</div>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <div className="text-center">
                <p className="text-xs text-red-400 mb-1">Weak Algorithm</p>
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2 text-red-300 text-sm">Java</div>
              </div>
              <span className="text-gray-600 text-2xl">vs</span>
              <div className="text-center">
                <p className="text-xs text-accent-blue mb-1">Our Agent</p>
                <div className="bg-accent-blue/10 border border-accent-blue/20 rounded-lg px-4 py-2 text-accent-blue font-semibold text-sm">
                  Software Engineering
                </div>
              </div>
            </div>
            <div className="mt-6 p-4 bg-white/5 rounded-lg">
              <p className="text-sm text-gray-300">
                <span className="text-accent-blue font-medium">Recommendation:</span> From Java Coding to Technical Interviews: A Practical DSA Roadmap
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Multiple interactions across programming, career, and hardware topics collectively suggest software engineering as the underlying interest.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 text-center text-sm text-gray-500">
          <p>The Algorithm Knows You Too Well — AI Recommendation Engine Prototype</p>
          <p className="mt-1">Demo data is fictional. No real social-media accounts are accessed.</p>
        </div>
      </footer>
    </div>
  );
}
