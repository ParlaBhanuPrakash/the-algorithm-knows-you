import { useState, useEffect } from "react";
import { User, Loader2, Save, Download, Film, Heart, Bookmark, MessageSquare, BarChart3 } from "lucide-react";
import { api } from "../services/api";

export default function Profile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", bio: "", avatarUrl: "" });
  const [msg, setMsg] = useState("");
  const [exporting, setExporting] = useState(false);

  useEffect(() => { loadProfile(); }, []);

  async function loadProfile() {
    setLoading(true);
    try {
      const res = await api.getProfile();
      setProfile(res.profile);
      setForm({
        name: res.profile?.name || "",
        email: res.profile?.email || "",
        bio: res.profile?.bio || "",
        avatarUrl: res.profile?.avatarUrl || "",
      });
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await api.updateProfile(form);
      setProfile(res.profile);
      setEditing(false);
      setMsg("Profile updated!");
      setTimeout(() => setMsg(""), 3000);
    } catch (err: any) {
      setMsg(`Error: ${err.message}`);
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      const data = await api.exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `algo-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMsg("Data exported successfully!");
      setTimeout(() => setMsg(""), 3000);
    } catch (err: any) {
      setMsg(`Export failed: ${err.message}`);
    }
    setExporting(false);
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-accent-blue" />
        <p className="text-gray-400">Loading profile...</p>
      </div>
    );
  }

  const stats = profile?.stats || {};

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <User className="w-6 h-6 text-accent-blue" /> Profile
          </h1>
          <p className="text-sm text-gray-400 mt-1">Manage your profile and data</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport} disabled={exporting}
            className="btn-secondary flex items-center gap-2 text-sm">
            <Download className="w-4 h-4" /> {exporting ? "Exporting..." : "Export Data"}
          </button>
        </div>
      </div>

      {msg && (
        <div className="mb-4 px-4 py-2 rounded-lg bg-accent-blue/10 border border-accent-blue/20 text-sm text-accent-blue">
          {msg}
        </div>
      )}

      {/* Stats cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {[
          { icon: Film, label: "Reels", value: stats.totalReels || 0, color: "text-blue-400" },
          { icon: Heart, label: "Interactions", value: stats.totalInteractions || 0, color: "text-red-400" },
          { icon: Bookmark, label: "Saved", value: stats.savedReels || 0, color: "text-yellow-400" },
          { icon: MessageSquare, label: "Feedback", value: stats.feedbackGiven || 0, color: "text-green-400" },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="glass-card p-4 text-center">
            <Icon className={`w-5 h-5 mx-auto mb-2 ${color}`} />
            <div className="text-2xl font-bold text-white">{value}</div>
            <div className="text-xs text-gray-400">{label}</div>
          </div>
        ))}
      </div>

      {/* Profile form */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-semibold text-lg">Profile Details</h2>
          {!editing && (
            <button onClick={() => setEditing(true)} className="btn-secondary text-sm">
              Edit Profile
            </button>
          )}
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Name</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full px-3 py-2 bg-dark-700 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-accent-blue/50" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Email</label>
              <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="w-full px-3 py-2 bg-dark-700 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-accent-blue/50" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Bio</label>
              <textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
                rows={3} className="w-full px-3 py-2 bg-dark-700 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-accent-blue/50 resize-none" />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex items-center gap-2 text-sm">
                <Save className="w-4 h-4" /> Save Changes
              </button>
              <button type="button" onClick={() => setEditing(false)} className="btn-secondary text-sm">
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center text-2xl font-bold">
                {(profile?.name || "?")[0].toUpperCase()}
              </div>
              <div>
                <h3 className="text-lg font-semibold">{profile?.name || "Unknown"}</h3>
                <p className="text-sm text-gray-400">{profile?.email || "No email set"}</p>
                <p className="text-xs text-gray-500">Member since {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : "unknown"}</p>
              </div>
            </div>
            {profile?.bio && (
              <div className="pt-4 border-t border-white/5">
                <p className="text-sm text-gray-300">{profile.bio}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Data export section */}
      <div className="glass-card p-6 mt-6">
        <h2 className="font-semibold mb-3 flex items-center gap-2">
          <Download className="w-5 h-5 text-accent-blue" /> Export Your Data
        </h2>
        <p className="text-sm text-gray-400 mb-4">
          Download a complete JSON export of your profile, reels, interests, recommendations, feedback, and analytics data.
        </p>
        <button onClick={handleExport} disabled={exporting}
          className="btn-primary flex items-center gap-2 text-sm">
          <Download className="w-4 h-4" />
          {exporting ? "Preparing export..." : "Download Full Export"}
        </button>
      </div>
    </div>
  );
}
