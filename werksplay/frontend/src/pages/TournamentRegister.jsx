import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getTournament, registerTeam }  from "../api/tournaments";
import { getAllActivePlayers }          from "../api/players";
import Spinner                          from "../components/common/Spinner";

export default function TournamentRegister() {
  const { id }   = useParams();
  const navigate = useNavigate();

  const [tournament, setT]        = useState(null);
  const [players,    setPlayers]  = useState([]);
  const [tLoading,   setTLoading] = useState(true);

  const [teamName,      setTeamName]      = useState("");
  const [teamPhoto,     setTeamPhoto]     = useState(null);
  const [photoPreview,  setPhotoPreview]  = useState(null);
  const [selectedIds,   setSelectedIds]   = useState([]);
  const [search,        setSearch]        = useState("");
  const [error,         setError]         = useState("");
  const [loading,       setLoading]       = useState(false);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setTeamPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  useEffect(() => {
    getTournament(id).then((r) => setT(r.data)).finally(() => setTLoading(false));
    getAllActivePlayers().then((r) => setPlayers(r.data.results ?? r.data));
  }, [id]);

  const filtered = useMemo(() =>
    players.filter((p) =>
      p.nickname.toLowerCase().includes(search.toLowerCase()) ||
      p.fullname.toLowerCase().includes(search.toLowerCase())
    ), [players, search]);

  const togglePlayer = (pid) => {
    setSelectedIds((prev) =>
      prev.includes(pid) ? prev.filter((x) => x !== pid) : [...prev, pid]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!teamName.trim()) return setError("Please enter a team name.");
    if (selectedIds.length < 1)
      return setError("Please select at least 1 player.");
    if (selectedIds.length > tournament.team_size)
      return setError(`Maximum ${tournament.team_size} players allowed per team.`);

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("name", teamName.trim());
      if (teamPhoto) fd.append("photo", teamPhoto);
      selectedIds.forEach((id) => fd.append("player_ids", id));
      await registerTeam(id, fd);
      navigate(`/tournaments/${id}`);
    } catch (err) {
      const data = err.response?.data;
      if (data && typeof data === "object") {
        const msgs = Object.entries(data).flatMap(([, v]) => Array.isArray(v) ? v : [v]).join(" ");
        setError(msgs);
      } else {
        setError(data ?? "Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (tLoading) return <Spinner size="lg" />;
  if (!tournament) return <p className="text-white/30 text-center py-20">Tournament not found.</p>;
  if (tournament.status !== "Registration")
    return (
      <div className="text-center py-20">
        <p className="text-4xl mb-3">🔒</p>
        <p className="font-game font-bold text-white/50">Registration is closed.</p>
        <Link to={`/tournaments/${id}`} className="btn-cyan mt-4 inline-flex">Back to Tournament</Link>
      </div>
    );

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="text-4xl mb-2">🏆</div>
        <h1 className="font-game font-bold text-3xl text-white uppercase tracking-wider">
          REGISTER <span className="text-cyan text-glow-cyan">TEAM</span>
        </h1>
        <p className="text-white/40 text-sm mt-2">{tournament.name} · {tournament.team_size}v{tournament.team_size}</p>
      </div>

      <form onSubmit={handleSubmit} className="card-cyan space-y-5">
        {error && (
          <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            ⚠️ {error}
          </div>
        )}

        {/* Team name */}
        <div>
          <label className="block text-white/60 text-xs font-game uppercase tracking-wider mb-2">
            Team Name *
          </label>
          <input className="input" placeholder="e.g. Team Alpha"
            value={teamName} onChange={(e) => setTeamName(e.target.value)} required />
        </div>

        {/* Team photo */}
        <div>
          <label className="block text-white/60 text-xs font-game uppercase tracking-wider mb-2">
            Team Photo <span className="text-white/30">(optional)</span>
          </label>
          <div className="flex items-center gap-4">
            {/* Preview */}
            <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-white/10 shrink-0 bg-navy-700 flex items-center justify-center">
              {photoPreview
                ? <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                : <span className="text-white/20 text-2xl">🛡️</span>}
            </div>
            <label className="btn-cyan cursor-pointer text-xs flex-1 justify-center">
              📷 {teamPhoto ? teamPhoto.name : "Upload Team Photo"}
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </label>
          </div>
        </div>

        {/* Player picker */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-white/60 text-xs font-game uppercase tracking-wider">
              Select Players *
            </label>
            <span className={`text-xs font-semibold font-game ${
              selectedIds.length === tournament.team_size
                ? "text-green-400"
                : selectedIds.length > 0
                ? "text-cyan"
                : "text-white/30"
            }`}>
              {selectedIds.length}/{tournament.team_size} selected
            </span>
          </div>

          {/* Search */}
          <div className="relative mb-2">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm">🔍</span>
            <input className="input pl-9 py-2 text-sm" placeholder="Search players…"
              value={search} onChange={(e) => setSearch(e.target.value)} />
            {search && (
              <button type="button" onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white text-sm">✕</button>
            )}
          </div>

          {/* Scrollable 3-col grid */}
          <div className="overflow-y-auto rounded-xl border border-white/10 bg-navy-700/40" style={{ maxHeight: "252px" }}>
            {filtered.length === 0
              ? <p className="text-white/30 text-xs text-center py-8">No players found.</p>
              : (
                <div className="grid grid-cols-3 gap-2 p-2">
                  {filtered.map((p) => {
                    const selected = selectedIds.includes(p.id);
                    return (
                      <button type="button" key={p.id} onClick={() => togglePlayer(p.id)}
                        className={`flex flex-col items-center gap-1.5 px-2 py-3 rounded-xl border transition-all duration-150 ${
                          selected
                            ? "bg-cyan/10 border-cyan/50"
                            : "bg-white/5 border-white/10 hover:border-white/30"
                        }`}
                      >
                        <div className={`w-11 h-11 rounded-full overflow-hidden border-2 ${selected ? "border-cyan/60" : "border-white/20"}`}>
                          {p.photo
                            ? <img src={p.photo} alt={p.nickname} className="w-full h-full object-cover" />
                            : <div className={`w-full h-full flex items-center justify-center font-bold font-game text-sm ${selected ? "bg-cyan/20 text-cyan" : "bg-navy-600 text-white/40"}`}>
                                {p.nickname?.[0]?.toUpperCase()}
                              </div>}
                        </div>
                        <span className={`text-xs font-semibold font-game truncate w-full text-center ${selected ? "text-cyan" : "text-white/60"}`}>
                          {p.nickname}
                        </span>
                        {selected && <span className="text-cyan text-xs">✓</span>}
                      </button>
                    );
                  })}
                </div>
              )}
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-gold w-full justify-center text-base py-4">
          {loading ? "Registering…" : "🏆 REGISTER TEAM"}
        </button>
      </form>
    </div>
  );
}
