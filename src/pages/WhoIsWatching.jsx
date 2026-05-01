const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import { useProfile } from "@/hooks/useProfile";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Check, X, Loader2, Upload } from "lucide-react";

const COLORS = ["#e53e3e", "#dd6b20", "#d69e2e", "#38a169", "#3182ce", "#805ad5", "#d53f8c"];

export default function WhoIsWatching() {
  const navigate = useNavigate();
  const { selectProfile } = useProfile();
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // profile being edited/created
  const [formName, setFormName] = useState("");
  const [formColor, setFormColor] = useState(COLORS[0]);
  const [formAvatar, setFormAvatar] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState(null);
  const fileRef = useRef();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const me = await db.auth.me();
      setUser(me);
      const data = await db.entities.Profile.filter({ user_email: me.email });
      setProfiles(data);
    } catch (e) {
      console.error("Failed to load profiles", e);
    }
    setLoading(false);
  };

  const openNew = () => {
    setEditing("new");
    setFormName("");
    setFormColor(COLORS[profiles.length % COLORS.length]);
    setFormAvatar("");
  };

  const openEdit = (p) => {
    setEditing(p);
    setFormName(p.name);
    setFormColor(p.color || COLORS[0]);
    setFormAvatar(p.avatar_url || "");
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await db.integrations.Core.UploadFile({ file });
    setFormAvatar(file_url);
    setUploading(false);
  };

  const handleSave = async () => {
    if (!formName.trim()) return;
    setSaving(true);
    const payload = { user_email: user.email, name: formName.trim(), color: formColor, avatar_url: formAvatar };
    if (editing === "new") {
      const created = await db.entities.Profile.create(payload);
      setProfiles((prev) => [...prev, created]);
    } else {
      const updated = await db.entities.Profile.update(editing.id, payload);
      setProfiles((prev) => prev.map((p) => p.id === editing.id ? updated : p));
    }
    setSaving(false);
    setEditing(null);
  };

  const handleDelete = async (p) => {
    if (!confirm(`Delete profile "${p.name}"?`)) return;
    await db.entities.Profile.delete(p.id);
    setProfiles((prev) => prev.filter((x) => x.id !== p.id));
  };

  const handleSelect = (p) => {
    selectProfile(p);
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter mb-2">Who's Watching?</h1>
        <p className="text-muted-foreground mb-12">Select your profile to continue</p>

        <div className="flex flex-wrap justify-center gap-8 mb-12">
          {profiles.map((p) => (
            <motion.div key={p.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-3 group cursor-pointer"
            >
              <div className="relative" onClick={() => handleSelect(p)}>
                <div
                  className="w-28 h-28 rounded-xl overflow-hidden border-2 border-transparent group-hover:border-primary transition-all"
                  style={{ background: p.avatar_url ? undefined : (p.color || COLORS[0]) }}
                >
                  {p.avatar_url ? (
                    <img src={p.avatar_url} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl font-black text-white/80">
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); openEdit(p); }}
                  className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-secondary border border-border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary hover:text-primary-foreground"
                >
                  <Pencil className="w-3 h-3" />
                </button>
              </div>
              <span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors">{p.name}</span>
            </motion.div>
          ))}

          {/* Add new */}
          <div className="flex flex-col items-center gap-3 cursor-pointer group" onClick={openNew}>
            <div className="w-28 h-28 rounded-xl border-2 border-dashed border-border flex items-center justify-center group-hover:border-primary transition-colors">
              <Plus className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors">Add Profile</span>
          </div>
        </div>
      </motion.div>

      {/* Edit / Create Modal */}
      <AnimatePresence>
        {editing !== null && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 p-6"
            onClick={() => setEditing(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card border border-border rounded-2xl p-8 w-full max-w-sm space-y-6"
            >
              <h2 className="text-xl font-bold">{editing === "new" ? "New Profile" : "Edit Profile"}</h2>

              {/* Avatar preview + upload */}
              <div className="flex flex-col items-center gap-3">
                <div
                  className="w-24 h-24 rounded-xl overflow-hidden cursor-pointer border border-border"
                  style={{ background: formAvatar ? undefined : formColor }}
                  onClick={() => fileRef.current.click()}
                >
                  {formAvatar ? (
                    <img src={formAvatar} alt="avatar" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-white/70">
                      <Upload className="w-5 h-5" />
                      <span className="text-[10px]">Upload</span>
                    </div>
                  )}
                </div>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                {uploading && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
                {formAvatar && (
                  <button onClick={() => setFormAvatar("")} className="text-xs text-muted-foreground hover:text-destructive transition-colors">
                    Remove photo
                  </button>
                )}
              </div>

              {/* Name */}
              <div>
                <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1 block">Name</label>
                <input
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Profile name"
                  className="w-full px-4 py-2.5 rounded-lg bg-secondary border border-border text-sm focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              {/* Color picker */}
              {!formAvatar && (
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">Color</label>
                  <div className="flex gap-2 flex-wrap">
                    {COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => setFormColor(c)}
                        className="w-8 h-8 rounded-full transition-transform hover:scale-110 border-2"
                        style={{ background: c, borderColor: formColor === c ? "white" : "transparent" }}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button onClick={() => setEditing(null)} className="flex-1 py-2.5 rounded-lg bg-secondary border border-border text-sm font-medium hover:bg-secondary/80 transition-colors">
                  Cancel
                </button>
                {editing !== "new" && (
                  <button onClick={() => { handleDelete(editing); setEditing(null); }} className="py-2.5 px-4 rounded-lg bg-destructive/10 text-destructive border border-destructive/20 text-sm font-medium hover:bg-destructive/20 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button onClick={handleSave} disabled={saving || !formName.trim()} className="flex-1 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}