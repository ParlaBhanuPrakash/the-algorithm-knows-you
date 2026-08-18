import { useState, useEffect } from "react";
import { Eye, Loader2, Sparkles, CheckSquare, Square } from "lucide-react";
import { api } from "../services/api";
import type { Reel, ReelAnalysis, InterestProfile } from "../types";

export default function Analyzer() {
  const [reels, setReels] = useState<Reel[]>([]);
  const [analyses, setAnalyses] = useState<ReelAnalysis[]>([]);
  const [profiles, setProfiles] = useState<InterestProfile[]>([]);
  const [selectedReel, setSelectedReel] = useState<Reel | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const result = await api.loadDemo();
      setReels(result.reels);
      setAnalyses(result.analyses);
      setProfiles(result.profiles);
      if (result.reels.length > 0) setSelectedReel(result.reels[0]);
      setSelectedIds(result.reels.map((r: Reel) => r.id));
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  async function runAnalysis() {
    setAnalyzing(true);
    try {
      const [aRes, pRes] = await Promise.all([api.analyze(), api.inferInterests()]);
      setAnalyses(aRes.analyses);
      setProfiles(pRes.profiles);
    } catch (e) {
      console.error(e);
    }
    setAnalyzing(false);
  }

  async function analyzeSelected(){ if(!selectedIds.length)return; setAnalyzing(true); try{ await Promise.all(selectedIds.map(id=>api.recordInteraction(id,"viewed"))); const [aRes,pRes]=await Promise.all([api.analyze(),api.inferInterests()]); setAnalyses(aRes.analyses); setProfiles(pRes.profiles);} finally{setAnalyzing(false);} }
  const toggleSelected=(id:string)=>setSelectedIds(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]);
  const currentAnalysis = selectedReel ? analyses.find(a => a.reelId === selectedReel.id) : null;

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-accent-blue" />
        <p className="text-gray-400">Loading reels...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Eye className="w-6 h-6 text-accent-blue" /> Reel Analyzer
        </h1>
        <div className="flex gap-2 flex-wrap justify-end"><button onClick={()=>setSelectedIds(reels.map(r=>r.id))} className="btn-secondary text-xs">Select all</button><button onClick={()=>setSelectedIds([])} className="btn-secondary text-xs">Clear</button><button onClick={analyzeSelected} className="btn-primary flex items-center gap-2 text-sm" disabled={analyzing||!selectedIds.length}>{analyzing?<Loader2 className="w-4 h-4 animate-spin"/>:<CheckSquare className="w-4 h-4"/>}Analyze Selected ({selectedIds.length})</button><button onClick={runAnalysis} className="btn-secondary flex items-center gap-2 text-sm" disabled={analyzing}><Sparkles className="w-4 h-4"/>Analyze All</button></div>
      </div>

      <p className="text-xs text-gray-500 mb-6">Fictional Demo Data</p>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Reel list */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-gray-400 mb-2">Reel Interactions</h2>
          {reels.map(reel => (
            <button
              key={reel.id}
              onClick={() => setSelectedReel(reel)}
              className={`w-full text-left p-3 rounded-xl transition-colors ${
                selectedReel?.id === reel.id ? "bg-accent-blue/10 border border-accent-blue/30" : "glass-card hover:bg-white/5"
              }`}
            >
              <div className="flex items-start gap-2"><span onClick={(e)=>{e.stopPropagation();toggleSelected(reel.id)}} className="mt-0.5 text-accent-blue cursor-pointer">{selectedIds.includes(reel.id)?<CheckSquare className="w-4 h-4"/>:<Square className="w-4 h-4 text-gray-500"/>}</span><div className="min-w-0"><p className="text-sm font-medium truncate">{reel.title}</p><p className="text-xs text-gray-400">{reel.category} • {reel.interactionType}</p></div></div>
            </button>
          ))}
        </div>

        {/* Reel detail */}
        <div className="lg:col-span-2 space-y-6">
          {selectedReel && (
            <div className="glass-card p-6">
              <h2 className="font-semibold text-lg mb-2">{selectedReel.title}</h2>
              <p className="text-sm text-gray-400 mb-4">{selectedReel.description}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div className="bg-white/5 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Category</p>
                  <p className="font-medium">{selectedReel.category}</p>
                </div>
                <div className="bg-white/5 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Creator</p>
                  <p className="font-medium">@{selectedReel.creator}</p>
                </div>
                <div className="bg-white/5 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Watch %</p>
                  <p className="font-medium">{selectedReel.watchPercentage}%</p>
                </div>
                <div className="bg-white/5 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Interaction</p>
                  <p className="font-medium capitalize">{selectedReel.interactionType}</p>
                </div>
              </div>
              <div className="flex gap-3 mt-3 text-xs">
                {selectedReel.liked && <span className="px-2 py-1 bg-red-500/20 text-red-300 rounded-full">Liked</span>}
                {selectedReel.saved && <span className="px-2 py-1 bg-yellow-500/20 text-yellow-300 rounded-full">Saved</span>}
                {selectedReel.shared && <span className="px-2 py-1 bg-blue-500/20 text-blue-300 rounded-full">Shared</span>}
              </div>
            </div>
          )}

          {/* AI Analysis */}
          {currentAnalysis && (
            <div className="glass-card p-6">
              <h3 className="font-semibold text-accent-blue mb-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4" /> AI Analysis
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-gray-500">Primary Topic</p>
                  <p className="font-medium">{currentAnalysis.primaryTopic}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Interest Signal</p>
                  <p className="font-medium">{currentAnalysis.interestSignal}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Secondary Topics</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {currentAnalysis.secondaryTopics.map(t => (
                      <span key={t} className="px-2 py-0.5 bg-white/5 rounded-full text-xs">{t}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Context</p>
                  <p className="text-sm">{currentAnalysis.context}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Educational Relevance</p>
                  <div className="w-full bg-white/5 rounded-full h-2 mt-1">
                    <div className="h-2 rounded-full bg-accent-blue" style={{ width: `${currentAnalysis.educationalRelevance * 100}%` }} />
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Technology Relevance</p>
                  <div className="w-full bg-white/5 rounded-full h-2 mt-1">
                    <div className="h-2 rounded-full bg-accent-purple" style={{ width: `${currentAnalysis.technologyRelevance * 100}%` }} />
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-4 bg-white/5 rounded-lg p-3">{currentAnalysis.explanation}</p>
            </div>
          )}

          {/* What AI thinks */}
          {profiles.length > 0 && (
            <div className="glass-card p-6 border border-accent-blue/20">
              <h3 className="font-semibold text-accent-blue mb-2">What the AI Thinks You Actually Like</h3>
              <div className="mb-3">
                <p className="text-lg font-bold gradient-text">{profiles[0].name}</p>
                <p className="text-xs text-gray-400">Confidence: {profiles[0].confidence} • Score: {Math.round(profiles[0].score * 100)}%</p>
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                {profiles[0].subInterests.map(s => (
                  <span key={s} className="px-2 py-1 bg-accent-purple/10 border border-accent-purple/20 rounded-full text-xs text-accent-purple">{s}</span>
                ))}
              </div>
              <p className="text-xs text-gray-500 italic">{profiles[0].explanation}</p>
              <p className="text-xs text-gray-500 mt-2">This is an inference from multiple interactions, not a definitive judgment.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
