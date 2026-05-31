import { useState, useEffect } from "react";
import { getGames, createGame, updateGame } from "../api/games";
import Spinner from "../components/common/Spinner";

export default function AdminGames() {
  const [games,    setGames]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing,  setEditing]  = useState(null);

  const [name,       setName]       = useState("");
  const [minPlayers, setMinPlayers] = useState(2);
  const [maxPlayers, setMaxPlayers] = useState("");  // "" = infinite
  const [isActive,   setIsActive]   = useState(true);
  const [saving,     setSaving]     = useState(false);
  const [error,      setError]      = useState("");

  const fetchGames = () => {
    setLoading(true);
    getGames().then((r) => setGames(r.data.results ?? r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchGames(); }, []);

  const openNew = () => {
    setEditing(null);
    setName(""); setMinPlayers(2); setMaxPlayers(""); setIsActive(true); setError("");
    setShowForm(true);
  };

  const openEdit = (g) => {
    setEditing(g);
    setName(g.name);
    setMinPlayers(g.min_players ?? 2);
    setMaxPlayers(g.max_players ?? "");
    setIsActive(g.is_active);
    setError("");
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");

    const min = parseInt(minPlayers, 10);
    const max = maxPlayers === "" ? null : parseInt(maxPlayers, 10);

    if (isNaN(min) || min < 2) return setError("Minimum players must be at least 2.");
    if (max !== null && max < min) return setError("Maximum players cannot be less than minimum.");

    const payload = {
      name:        name.trim(),
      min_players: min,
      max_players: max,
      is_active:   isActive,
    };

    setSaving(true);
    try {
      if (editing) await updateGame(editing.id, payload);
      else         await createGame(payload);
      setShowForm(false);
      fetchGames();
    } catch (err) {
      const data = err.response?.data;
      if (data && typeof data === "object") {
        const msgs = Object.entries(data)
          .flatMap(([k, v]) => (Array.isArray(v) ? v.map((m) => `${k}: ${m}`) : [`${k}: ${v}`]))
          .join(" | ");
        setError(msgs);
      } else {
        setError(data ?? "Something went wrong.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-game font-bold text-2xl text-white">🎮 Game Management</h1>
        <button onClick={openNew} className="btn-cyan">+ Add Game</button>
      </div>

      {loading ? <Spinner /> : (
        <div className="space-y-2">
          {games.length === 0 && (
            <p className="text-white/30 text-sm text-center py-10">No games yet. Add one above.</p>
          )}
          {games.map((g) => (
            <div key={g.id} className="card-cyan flex items-center gap-4">
              <div className="flex-1">
                <p className="font-game font-semibold text-white">{g.name}</p>
                <p className="text-white/40 text-xs">
                  Players: <span className="text-cyan font-semibold">{g.player_count_label}</span>
                  {!g.is_active && <span className="ml-2 text-red-400">(inactive)</span>}
                </p>
              </div>
              <button onClick={() => openEdit(g)} className="btn-cyan text-xs py-1.5 px-3 shrink-0">Edit</button>
            </div>
          ))}
        </div>
      )}

      {/* ── Modal ── */}
      {showForm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card-cyan w-full max-w-sm">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-game font-bold text-lg text-white">
                {editing ? "Edit Game" : "New Game"}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-white/40 hover:text-white text-xl">✕</button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {error && (
                <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                  ⚠️ {error}
                </div>
              )}

              <div>
                <label className="block text-white/60 text-xs font-game uppercase tracking-wider mb-1.5">
                  Game Name *
                </label>
                <input
                  className="input" placeholder="e.g. Chess, Tong-its"
                  value={name} onChange={(e) => setName(e.target.value)} required
                />
              </div>

              {/* Player count range */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/60 text-xs font-game uppercase tracking-wider mb-1.5">
                    Min Players *
                  </label>
                  <input
                    className="input" type="number" min="2" placeholder="2"
                    value={minPlayers} onChange={(e) => setMinPlayers(e.target.value)} required
                  />
                </div>
                <div>
                  <label className="block text-white/60 text-xs font-game uppercase tracking-wider mb-1.5">
                    Max Players
                  </label>
                  <input
                    className="input" type="number" min={minPlayers} placeholder="∞ (leave blank)"
                    value={maxPlayers} onChange={(e) => setMaxPlayers(e.target.value)}
                  />
                  <p className="text-white/20 text-xs mt-1">Leave blank for no limit</p>
                </div>
              </div>

              {/* Preview label */}
              <div className="px-3 py-2 rounded-lg bg-navy-700 border border-white/5 text-xs text-white/50">
                Player count label: <span className="text-cyan font-semibold">
                  {maxPlayers === ""
                    ? `${minPlayers}+`
                    : minPlayers === maxPlayers
                    ? `${minPlayers}`
                    : `${minPlayers}–${maxPlayers}`}
                </span> players
              </div>

              {/* Active toggle — edit only */}
              {editing && (
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <div
                    onClick={() => setIsActive(!isActive)}
                    className={`w-10 h-5 rounded-full transition-colors duration-200 relative cursor-pointer ${
                      isActive ? "bg-cyan/60" : "bg-white/10"
                    }`}
                  >
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
                      isActive ? "translate-x-5" : "translate-x-0.5"
                    }`} />
                  </div>
                  <span className="text-sm text-white/70">{isActive ? "Active" : "Inactive"}</span>
                </label>
              )}

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-gold flex-1 justify-center">
                  {saving ? "Saving…" : editing ? "Save Changes" : "Add Game"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-danger flex-1 justify-center">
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
