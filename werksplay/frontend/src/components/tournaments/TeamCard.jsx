import { useState, useMemo, useRef, useEffect } from "react";

/** Single reusable team avatar — shows photo or shield fallback */
export function TeamAvatar({ team, size = "md" }) {
  const sizes = { sm: "w-7 h-7 text-sm", md: "w-10 h-10 text-base", lg: "w-16 h-16 text-2xl" };
  return (
    <div className={`${sizes[size]} rounded-xl overflow-hidden border border-white/10 shrink-0 bg-navy-700 flex items-center justify-center`}>
      {team?.photo
        ? <img src={team.photo} alt={team.name} className="w-full h-full object-cover" />
        : <span className="text-white/30">🛡️</span>}
    </div>
  );
}

export default function TeamCard({
  team, teamSize, registrationOpen,
  onDelete, onRemoveMember, onAddMember,
  allPlayers = [],
}) {
  const isFull = team.member_count >= teamSize;

  const takenPlayerIds = useMemo(() =>
    new Set(team.members?.map((m) => m.player?.id ?? m.player_detail?.id) ?? []),
    [team.members]
  );

  const [showAdd,    setShowAdd]    = useState(false);
  const [search,     setSearch]     = useState("");
  const [addLoading, setAddLoading] = useState(false);
  const [addError,   setAddError]   = useState("");
  const dropRef = useRef(null);

  useEffect(() => {
    const h = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setShowAdd(false);
        setSearch("");
        setAddError("");
      }
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const filtered = useMemo(() =>
    allPlayers.filter((p) => {
      const q = search.toLowerCase();
      return (
        !takenPlayerIds.has(p.id) &&
        (p.nickname.toLowerCase().includes(q) || p.fullname.toLowerCase().includes(q))
      );
    }),
    [allPlayers, search, takenPlayerIds]
  );

  const handleAdd = async (playerId) => {
    setAddError("");
    setAddLoading(true);
    try {
      await onAddMember(team.id, playerId);
      setShowAdd(false);
      setSearch("");
    } catch (err) {
      setAddError(err.response?.data?.detail ?? "Failed to add player.");
    } finally {
      setAddLoading(false);
    }
  };

  return (
    <div className="card-cyan hover:border-cyan/50 transition-all duration-200">
      {/* Header — team photo + name + delete */}
      <div className="flex items-center gap-3 mb-3">
        <TeamAvatar team={team} size="md" />
        <div className="flex-1 min-w-0">
          <h3 className="font-game font-bold text-white text-base truncate">{team.name}</h3>
          <span className={`text-xs font-game font-semibold ${
            isFull ? "text-green-400" : "text-yellow-400"
          }`}>
            {team.member_count}/{teamSize} players
            {!isFull && <span className="text-yellow-400/50 ml-1">⚠ Incomplete</span>}
          </span>
        </div>
        {registrationOpen && (
          <button
            onClick={() => onDelete(team.id)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-game font-semibold bg-red-500/10 border border-red-500/20 text-red-400/70 hover:text-red-400 hover:border-red-500/50 hover:bg-red-500/20 transition-all duration-150 shrink-0"
          >
            🗑
          </button>
        )}
      </div>

      {/* Members */}
      <div className="flex flex-col gap-2 mb-3">
        {team.members?.map((m) => (
          <div key={m.id} className="flex items-center gap-2 group">
            <div className="w-7 h-7 rounded-full overflow-hidden border border-white/10 shrink-0">
              {m.player_detail?.photo
                ? <img src={m.player_detail.photo} alt={m.player_detail.nickname} className="w-full h-full object-cover" />
                : <div className="w-full h-full bg-navy-600 flex items-center justify-center text-white/40 text-xs font-bold">
                    {m.player_detail?.nickname?.[0]?.toUpperCase()}
                  </div>}
            </div>
            <span className="text-white/60 text-xs font-game flex-1">{m.player_detail?.nickname}</span>
            {registrationOpen && (
              <button
                onClick={() => onRemoveMember(team.id, m.id)}
                className="opacity-0 group-hover:opacity-100 text-red-400/50 hover:text-red-400 text-xs transition-all duration-150 shrink-0"
              >✕</button>
            )}
          </div>
        ))}
        {team.members?.length === 0 && (
          <p className="text-white/20 text-xs italic">No members yet.</p>
        )}
      </div>

      {/* Add player */}
      {registrationOpen && !isFull && (
        <div className="relative" ref={dropRef}>
          <button
            onClick={() => { setShowAdd(!showAdd); setSearch(""); setAddError(""); }}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-dashed border-cyan/30 text-cyan/60 hover:border-cyan/60 hover:text-cyan text-xs font-game font-semibold transition-all duration-200"
          >
            + Add Player
          </button>

          {showAdd && (
            <div className="absolute bottom-full mb-1 left-0 right-0 z-50 bg-navy-800 border border-cyan/30 rounded-xl shadow-cyan overflow-hidden">
              <div className="p-2 border-b border-white/10">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-xs">🔍</span>
                  <input autoFocus className="input pl-8 py-1.5 text-xs" placeholder="Search players…"
                    value={search} onChange={(e) => setSearch(e.target.value)}
                    onClick={(e) => e.stopPropagation()} />
                </div>
              </div>
              {addError && <p className="px-3 py-2 text-red-400 text-xs bg-red-500/10">⚠️ {addError}</p>}
              <ul className="overflow-y-auto" style={{ maxHeight: "180px" }}>
                {filtered.length === 0
                  ? <li className="px-4 py-3 text-white/30 text-xs text-center">
                      {search ? `No players match "${search}"` : "All players are in a team."}
                    </li>
                  : filtered.map((p) => (
                    <li key={p.id} onClick={() => !addLoading && handleAdd(p.id)}
                      className="flex items-center gap-3 px-3 py-2.5 cursor-pointer text-white/70 hover:bg-white/5 hover:text-white transition-all duration-100"
                    >
                      <div className="w-7 h-7 rounded-full overflow-hidden border border-white/10 shrink-0">
                        {p.photo
                          ? <img src={p.photo} alt={p.nickname} className="w-full h-full object-cover" />
                          : <div className="w-full h-full bg-navy-600 flex items-center justify-center text-white/40 text-xs font-bold">
                              {p.nickname?.[0]?.toUpperCase()}
                            </div>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-game font-semibold text-xs truncate">{p.nickname}</p>
                        <p className="text-white/30 text-xs truncate">{p.fullname}</p>
                      </div>
                      {addLoading && <span className="text-cyan text-xs shrink-0">…</span>}
                    </li>
                  ))
                }
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
