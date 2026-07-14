import { useEffect, useState } from "react";
import { Link }                from "react-router-dom";
import { getTournaments, createTournament } from "../api/tournaments";
import { getGames }            from "../api/games";
import Spinner                 from "../components/common/Spinner";

const STATUS_COLORS = {
  "Registration": "text-cyan border-cyan/30 bg-cyan/10",
  "In Progress":  "text-gold border-gold/30 bg-gold/10",
  "Completed":    "text-green-400 border-green-500/30 bg-green-500/10",
};

export default function AdminTournaments() {
  const [tournaments, setTournaments] = useState([]);
  const [games,       setGames]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [showForm,    setShowForm]    = useState(false);

  const [name,       setName]       = useState("");
  const [gameId,     setGameId]     = useState("");
  const [teamSize,   setTeamSize]   = useState(2);
  const [saving,     setSaving]     = useState(false);
  const [error,      setError]      = useState("");

  const fetchAll = () => {
    setLoading(true);
    Promise.all([
      getTournaments(),
      getGames(),
    ]).then(([tr, gm]) => {
      setTournaments(tr.data.results ?? tr.data);
      setGames(gm.data.results ?? gm.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("Name is required.");
    if (!gameId)      return setError("Please select a game.");
    setSaving(true);
    try {
      await createTournament({ name: name.trim(), game: gameId, team_size: teamSize });
      setShowForm(false);
      setName(""); setGameId(""); setTeamSize(2);
      fetchAll();
    } catch (err) {
      const data = err.response?.data;
      setError(typeof data === "object" ? JSON.stringify(data) : data ?? "Error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-game font-bold text-2xl text-white">🏆 Tournaments</h1>
        <button onClick={() => setShowForm(true)} className="btn-cyan">+ Create Tournament</button>
      </div>

      {loading ? <Spinner /> : (
        <div className="space-y-3">
          {tournaments.length === 0 && (
            <p className="text-white/30 text-center py-10">No tournaments yet.</p>
          )}
          {tournaments.map((t) => (
            <div key={t.id} className="card-cyan flex items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap mb-1">
                  <span className="font-game font-bold text-white">{t.name}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${STATUS_COLORS[t.status]}`}>
                    {t.status}
                  </span>
                </div>
                <p className="text-white/40 text-xs font-game">
                  🕹️ {t.game_detail?.name} &nbsp;·&nbsp; 👥 {t.team_size}v{t.team_size} &nbsp;·&nbsp; {t.team_count} teams
                </p>
              </div>
              <Link to={`/admin/tournaments/${t.id}`} className="btn-cyan text-xs py-1.5 px-3 shrink-0">
                Manage
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* Create modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card-cyan w-full max-w-sm">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-game font-bold text-lg text-white">New Tournament</h2>
              <button onClick={() => setShowForm(false)} className="text-white/40 hover:text-white text-xl">✕</button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              {error && (
                <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                  ⚠️ {error}
                </div>
              )}
              <div>
                <label className="block text-white/60 text-xs font-game uppercase tracking-wider mb-1.5">Tournament Name *</label>
                <input className="input" placeholder="e.g. Valorant Summer Cup"
                  value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div>
                <label className="block text-white/60 text-xs font-game uppercase tracking-wider mb-1.5">Game *</label>
                <select className="input" value={gameId} onChange={(e) => setGameId(e.target.value)}>
                  <option value="">Select a game…</option>
                  {games.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-white/60 text-xs font-game uppercase tracking-wider mb-1.5">Players Per Team *</label>
                <input className="input" type="number" min="1" max="20"
                  value={teamSize} onChange={(e) => setTeamSize(parseInt(e.target.value, 10))} />
                <p className="text-white/20 text-xs mt-1">e.g. 5 = 5v5, 2 = 2v2, 1 = 1v1</p>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-gold flex-1 justify-center">
                  {saving ? "Creating…" : "Create"}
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
