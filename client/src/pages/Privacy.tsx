import { Shield } from "lucide-react";

export default function Privacy() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
        <Shield className="w-6 h-6 text-accent-blue" /> Privacy & Data Notice
      </h1>
      <p className="text-sm text-gray-400 mb-8">How we handle your data</p>

      <div className="space-y-6">
        <div className="glass-card p-6">
          <h2 className="font-semibold mb-3">Data Sources</h2>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>• Demo data is entirely fictional. No real user data is used.</li>
            <li>• Real social-media access requires platform API permissions and proper authentication.</li>
            <li>• No social-media passwords are collected or stored.</li>
            <li>• No private accounts are scraped or accessed.</li>
          </ul>
        </div>

        <div className="glass-card p-6">
          <h2 className="font-semibold mb-3">Data Handling</h2>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>• Data collection is minimized to only what is necessary for recommendations.</li>
            <li>• Users can delete interaction history at any time.</li>
            <li>• No data is shared with third parties.</li>
            <li>• All processing happens locally in demo mode.</li>
          </ul>
        </div>

        <div className="glass-card p-6">
          <h2 className="font-semibold mb-3">Recommendation Transparency</h2>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>• Recommendations are probabilistic inferences, not facts.</li>
            <li>• Every recommendation includes an explanation of why it was suggested.</li>
            <li>• Users can provide feedback to improve future recommendations.</li>
            <li>• The system does not make definitive claims about personality or abilities.</li>
          </ul>
        </div>

        <div className="glass-card p-6 border border-accent-blue/20">
          <h2 className="font-semibold mb-3 text-accent-blue">Important Statement</h2>
          <p className="text-sm text-gray-300">
            Your recommendations are inferences, not definitive judgments about your personality, abilities, or future.
            The system identifies patterns in content interactions to suggest potentially relevant technology content.
            These patterns may change over time and do not represent a complete picture of your interests or capabilities.
          </p>
        </div>
      </div>
    </div>
  );
}
