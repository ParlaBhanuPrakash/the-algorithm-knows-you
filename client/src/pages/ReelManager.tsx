import { useState, useEffect, useCallback } from "react";
import { Search, Plus, Edit3, Trash2, X, Save, ChevronLeft, ChevronRight, Film, Loader2, Filter } from "lucide-react";
import { api } from "../services/api";

interface ReelFormData {
  title: string;
  description: string;
  category: string;
  creator: string;
  interactionType: string;
  watchPercentage: number;
  liked: boolean;
  saved: boolean;
  shared: boolean;
  extractedTopics: string;
  inferredConcepts: string;
  sourceUrl: string;
  videoUrl: string;
}

const emptyForm: ReelFormData = {
  title: "", description: "", category: "", creator: "",
  interactionType: "viewed", watchPercentage: 0,
  liked: false, saved: false, shared: false,
  extractedTopics: "", inferredConcepts: "", sourceUrl: "", videoUrl: ""
};

export default function ReelManager() {
  const [reels, setReels] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ReelFormData>(emptyForm);
  const [actionMsg, setActionMsg] = useState("");
  const limit = 10;

  const loadReels = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.searchReels(search, categoryFilter || undefined, page, limit);
      setReels(result.reels);
      setTotal(result.total);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, [search, categoryFilter, page]);

  useEffect(() => { loadReels(); }, [loadReels]);

  useEffect(() => {
    api.getReelCategories().then(r => setCategories(r.categories)).catch(() => {});
  }, []);

  function openCreate() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setActionMsg("");
  }

  function openEdit(reel: any) {
    setForm({
      title: reel.title,
      description: reel.description,
      category: reel.category,
      creator: reel.creator,
      interactionType: reel.interactionType,
      watchPercentage: reel.watchPercentage,
      liked: reel.liked,
      saved: reel.saved,
      shared: reel.shared,
      extractedTopics: (reel.extractedTopics || []).join(", "),
      inferredConcepts: (reel.inferredConcepts || []).join(", "),
      sourceUrl: reel.sourceUrl || "",
      videoUrl: reel.videoUrl || "",
    });
    setEditingId(reel.id);
    setShowForm(true);
    setActionMsg("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...form,
      watchPercentage: Number(form.watchPercentage),
      extractedTopics: form.extractedTopics.split(",").map((s: string) => s.trim()).filter(Boolean),
      inferredConcepts: form.inferredConcepts.split(",").map((s: string) => s.trim()).filter(Boolean),
      sourceUrl: form.sourceUrl.trim(),
      videoUrl: form.videoUrl.trim(),
    };
    try {
      if (editingId) {
        await api.updateReel(editingId, payload);
        setActionMsg("Reel updated successfully!");
      } else {
        await api.createReel(payload);
        setActionMsg("Reel created successfully!");
      }
      setShowForm(false);
      loadReels();
      api.getReelCategories().then(r => setCategories(r.categories)).catch(() => {});
    } catch (err: any) {
      setActionMsg(`Error: ${err.message}`);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this reel? This will also remove related interactions and saved entries.")) return;
    try {
      await api.deleteReel(id);
      setActionMsg("Reel deleted.");
      loadReels();
    } catch (err: any) {
      setActionMsg(`Error: ${err.message}`);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Film className="w-6 h-6 text-accent-blue" /> Reel Manager
          </h1>
          <p className="text-sm text-gray-400 mt-1">Create, search, edit, and manage all reels in the database</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Add Reel
        </button>
      </div>

      {actionMsg && (
        <div className="mb-4 px-4 py-2 rounded-lg bg-accent-blue/10 border border-accent-blue/20 text-sm text-accent-blue">
          {actionMsg}
        </div>
      )}

      {/* Search and filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search reels by title, description, creator..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2.5 bg-dark-700 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent-blue/50"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <select
            value={categoryFilter}
            onChange={e => { setCategoryFilter(e.target.value); setPage(1); }}
            className="pl-10 pr-8 py-2.5 bg-dark-700 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-accent-blue/50 appearance-none"
          >
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Results count */}
      <div className="text-xs text-gray-500 mb-3">
        {total} reel{total !== 1 ? "s" : ""} found &middot; Page {page} of {totalPages}
      </div>

      {/* Reels table */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-accent-blue" />
        </div>
      ) : reels.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Film className="w-12 h-12 mx-auto mb-4 text-gray-600" />
          <p className="text-gray-400">No reels found. Try a different search or add new reels.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reels.map(reel => (
            <div key={reel.id} className="glass-card p-4 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-medium text-white truncate">{reel.title}</h3>
                  <span className="px-2 py-0.5 text-xs rounded-full bg-accent-purple/20 text-accent-purple whitespace-nowrap">
                    {reel.category}
                  </span>
                </div>
                <p className="text-xs text-gray-400 line-clamp-1">{reel.description}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                  <span>@{reel.creator}</span>
                  <span>{reel.watchPercentage}% watched</span>
                  {reel.liked && <span className="text-red-400">Liked</span>}
                  {reel.saved && <span className="text-yellow-400">Saved</span>}
                  {reel.shared && <span className="text-blue-400">Shared</span>}
                  <span>{(reel.extractedTopics || []).length} topics</span>
                  {reel.sourceUrl && <a href={reel.sourceUrl} target="_blank" rel="noreferrer" className="text-accent-blue hover:underline" onClick={e=>e.stopPropagation()}>Open Reel</a>}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => openEdit(reel)}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                  title="Edit"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(reel.id)}
                  className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-lg bg-white/5 text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm text-gray-400">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-lg bg-white/5 text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Create/Edit modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-card p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">{editingId ? "Edit Reel" : "Create New Reel"}</h2>
              <button onClick={() => setShowForm(false)} className="p-1 rounded-lg hover:bg-white/10 text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Title *</label>
                <input required value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  className="w-full px-3 py-2 bg-dark-700 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-accent-blue/50" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  rows={3} className="w-full px-3 py-2 bg-dark-700 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-accent-blue/50 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Category *</label>
                  <input required value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    className="w-full px-3 py-2 bg-dark-700 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-accent-blue/50" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Creator *</label>
                  <input required value={form.creator} onChange={e => setForm(f => ({ ...f, creator: e.target.value }))}
                    className="w-full px-3 py-2 bg-dark-700 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-accent-blue/50" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Interaction Type</label>
                  <select value={form.interactionType} onChange={e => setForm(f => ({ ...f, interactionType: e.target.value }))}
                    className="w-full px-3 py-2 bg-dark-700 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-accent-blue/50">
                    <option value="viewed">Viewed</option>
                    <option value="liked">Liked</option>
                    <option value="saved">Saved</option>
                    <option value="shared">Shared</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Watch %</label>
                  <input type="number" min={0} max={100} value={form.watchPercentage}
                    onChange={e => setForm(f => ({ ...f, watchPercentage: parseInt(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 bg-dark-700 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-accent-blue/50" />
                </div>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm text-gray-300">
                  <input type="checkbox" checked={form.liked} onChange={e => setForm(f => ({ ...f, liked: e.target.checked }))}
                    className="rounded bg-dark-700 border-white/20" /> Liked
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-300">
                  <input type="checkbox" checked={form.saved} onChange={e => setForm(f => ({ ...f, saved: e.target.checked }))}
                    className="rounded bg-dark-700 border-white/20" /> Saved
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-300">
                  <input type="checkbox" checked={form.shared} onChange={e => setForm(f => ({ ...f, shared: e.target.checked }))}
                    className="rounded bg-dark-700 border-white/20" /> Shared
                </label>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Topics (comma-separated)</label>
                <input value={form.extractedTopics} onChange={e => setForm(f => ({ ...f, extractedTopics: e.target.value }))}
                  placeholder="Java, programming, debugging"
                  className="w-full px-3 py-2 bg-dark-700 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-accent-blue/50" />
              </div>
              <div className="grid sm:grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Reel / Source URL</label><input value={form.sourceUrl} onChange={e=>setForm(f=>({...f,sourceUrl:e.target.value}))} placeholder="https://..." className="w-full px-3 py-2 bg-dark-700 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-accent-blue/50" /></div><div><label className="block text-xs text-gray-400 mb-1">Video URL (optional)</label><input value={form.videoUrl} onChange={e=>setForm(f=>({...f,videoUrl:e.target.value}))} placeholder="https://.../video.mp4" className="w-full px-3 py-2 bg-dark-700 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-accent-blue/50" /></div></div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Concepts (comma-separated)</label>
                <input value={form.inferredConcepts} onChange={e => setForm(f => ({ ...f, inferredConcepts: e.target.value }))}
                  placeholder="Software Development, Programming"
                  className="w-full px-3 py-2 bg-dark-700 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-accent-blue/50" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex items-center gap-2 text-sm flex-1 justify-center">
                  <Save className="w-4 h-4" /> {editingId ? "Update Reel" : "Create Reel"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary text-sm flex-1">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
