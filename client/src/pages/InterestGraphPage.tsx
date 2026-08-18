import { useState, useEffect, useMemo } from "react";
import { Network, Loader2 } from "lucide-react";
import { api } from "../services/api";
import type { InterestGraph, GraphNode } from "../types";

export default function InterestGraphPage() {
  const [graph, setGraph] = useState<InterestGraph | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  useEffect(() => {
    loadGraph();
  }, []);

  async function loadGraph() {
    setLoading(true);
    try {
      await api.loadDemo();
      const res = await api.getInterestGraph();
      setGraph(res.graph);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  const positionedNodes = useMemo(() => {
    if (!graph) return [];
    const cx = 400, cy = 300;
    const topNodes = graph.nodes.filter(n => n.score > 0.5);
    const subNodes = graph.nodes.filter(n => n.score <= 0.5);

    return graph.nodes.map((node, i) => {
      const isTop = topNodes.includes(node);
      if (isTop) {
        const idx = topNodes.indexOf(node);
        const angle = (idx / topNodes.length) * Math.PI * 2 - Math.PI / 2;
        const radius = 100;
        return { ...node, x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
      } else {
        const parentEdge = graph.edges.find(e => e.target === node.id);
        const parent = parentEdge ? graph.nodes.find(n => n.id === parentEdge.source) : null;
        const parentPos = parent ? (graph.nodes.indexOf(parent)) : 0;
        const parentIdx = topNodes.indexOf(parent!);
        const parentAngle = parentIdx >= 0 ? (parentIdx / topNodes.length) * Math.PI * 2 - Math.PI / 2 : 0;
        const siblings = subNodes.filter(n => graph.edges.some(e => e.target === n.id && e.source === parent?.id));
        const sibIdx = siblings.indexOf(node);
        const spread = 60;
        const angle = parentAngle + (sibIdx - siblings.length / 2) * 0.4;
        const radius = 200;
        return { ...node, x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
      }
    });
  }, [graph]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-accent-blue" />
        <p className="text-gray-400">Building interest graph...</p>
      </div>
    );
  }

  if (!graph || graph.nodes.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold mb-4">Interest Graph</h1>
        <div className="glass-card p-8 text-center text-gray-400">
          No interest data available. Load the demo first.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
        <Network className="w-6 h-6 text-accent-blue" /> Interest Graph
      </h1>
      <p className="text-sm text-gray-400 mb-6">Visual map of inferred interests and their relationships</p>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-4 overflow-hidden">
          <svg viewBox="0 0 800 600" className="w-full h-[500px]">
            {/* Edges */}
            {graph.edges.map((edge, i) => {
              const source = positionedNodes.find(n => n.id === edge.source);
              const target = positionedNodes.find(n => n.id === edge.target);
              if (!source || !target) return null;
              return (
                <line
                  key={i}
                  x1={source.x} y1={source.y}
                  x2={target.x} y2={target.y}
                  stroke="rgba(139,92,246,0.3)"
                  strokeWidth={Math.max(1, edge.weight * 3)}
                />
              );
            })}
            {/* Nodes */}
            {positionedNodes.map((node) => {
              const radius = Math.max(15, node.score * 35);
              return (
                <g key={node.id} onClick={() => setSelectedNode(node)} className="cursor-pointer">
                  <circle
                    cx={node.x} cy={node.y} r={radius}
                    fill={node.score > 0.6 ? "rgba(59,130,246,0.3)" : "rgba(139,92,246,0.2)"}
                    stroke={node.score > 0.6 ? "#3b82f6" : "#8b5cf6"}
                    strokeWidth={1.5}
                  />
                  <text
                    x={node.x} y={node.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="white"
                    fontSize={node.score > 0.5 ? 11 : 9}
                    fontWeight={node.score > 0.5 ? "bold" : "normal"}
                  >
                    {node.label.length > 14 ? node.label.slice(0, 12) + "…" : node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Detail panel */}
        <div className="space-y-4">
          <div className="glass-card p-5">
            <h3 className="font-semibold text-sm mb-3">Graph Legend</h3>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-accent-blue/30 border border-accent-blue" />
                <span>Strong interest (high score)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-accent-purple/30 border border-accent-purple" />
                <span>Sub-interest / related</span>
              </div>
              <p className="text-gray-500 mt-2">Node size = interest strength. Edge thickness = relationship strength.</p>
            </div>
          </div>

          {selectedNode ? (
            <div className="glass-card p-5 border border-accent-blue/20">
              <h3 className="font-semibold mb-1">{selectedNode.label}</h3>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs px-2 py-0.5 bg-accent-blue/20 text-accent-blue rounded-full">
                  Score: {Math.round(selectedNode.score * 100)}%
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  selectedNode.confidence === "High" ? "bg-green-500/20 text-green-400" :
                  selectedNode.confidence === "Medium" ? "bg-yellow-500/20 text-yellow-400" :
                  "bg-gray-500/20 text-gray-400"
                }`}>{selectedNode.confidence}</span>
              </div>
              <p className="text-xs text-gray-400 mb-3">{selectedNode.explanation}</p>
              <p className="text-xs text-gray-500 font-medium mb-1">Why is this interest here?</p>
              <p className="text-xs text-gray-400">
                {selectedNode.supportingReels.length > 0
                  ? `Based on ${selectedNode.supportingReels.length} reel interaction(s).`
                  : "Inferred from related interest clusters."}
              </p>
            </div>
          ) : (
            <div className="glass-card p-5 text-center text-sm text-gray-400">
              Click a node to see details
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
