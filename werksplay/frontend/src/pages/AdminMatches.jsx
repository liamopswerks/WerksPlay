import { useState }   from "react";
import { useMatches } from "../hooks/useMatches";
import { approveMatch, declineMatch } from "../api/matches";
import StatusBadge    from "../components/common/StatusBadge";
import FilterTabs     from "../components/common/FilterTabs";
import Spinner        from "../components/common/Spinner";
import { Link }       from "react-router-dom";

const FILTERS = [
  { label: "All",      value: "" },
  { label: "Pending",  value: "Pending" },
  { label: "Approved", value: "Approved" },
  { label: "Declined", value: "Declined" },
];

function parseError(err) {
  const data = err?.response?.data;
  if (!data) return "Something went wrong.";
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;
  if (Array.isArray(data)) return data.join(" ");
  return Object.entries(data)
    .flatMap(([, v]) => (Array.isArray(v) ? v : [v]))
    .join(" ");
}

export default function AdminMatches() {
  const [filter, setFilter]           = useState("Pending");
  const { data, loading, refresh }    = useMatches(filter);
  const [busy, setBusy]               = useState(null);
  const [errorMap, setErrorMap]       = useState({});  // { matchId: "error msg" }

  const setMatchError = (id, msg) =>
    setErrorMap((prev) => ({ ...prev, [id]: msg }));
  const clearMatchError = (id) =>
    setErrorMap((prev) => { const n = { ...prev }; delete n[id]; return n; });

  const handleApprove = async (id) => {
    clearMatchError(id);
    setBusy(id);
    try {
      await approveMatch(id);
      refresh();
    } catch (err) {
      setMatchError(id, parseError(err));
    } finally {
      setBusy(null);
    }
  };

  const handleDecline = async (id) => {
    clearMatchError(id);
    setBusy(id);
    try {
      await declineMatch(id);
      refresh();
    } catch (err) {
      setMatchError(id, parseError(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div>
      <h1 className="font-game font-bold text-2xl text-white mb-6">🎮 Match Moderation</h1>
      <FilterTabs options={FILTERS} active={filter} onChange={setFilter} />

      {loading ? <Spinner /> : (
        <div className="space-y-3">
          {data.length === 0 && (
            <p className="text-white/30 text-center py-10">No matches found.</p>
          )}
          {data.map((m) => {
            const winners = m.participants?.filter((p) => p.is_winner) ?? [];
            const others  = m.participants?.filter((p) => !p.is_winner) ?? [];
            const errMsg  = errorMap[m.id];
            return (
              <div key={m.id} className="card-cyan flex flex-col gap-3">
                {/* Error banner */}
                {errMsg && (
                  <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                    <span className="shrink-0">⚠️</span>
                    <span>{errMsg}</span>
                    <button onClick={() => clearMatchError(m.id)} className="ml-auto shrink-0 hover:text-red-300">✕</button>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-game font-bold text-cyan">{m.game_detail?.name}</span>
                      <span className="text-white/30 text-xs font-game">
                        {m.game_detail?.player_count_label} players
                      </span>
                      <StatusBadge status={m.status} />
                    </div>
                    <div className="flex flex-wrap gap-1 mb-1">
                      {winners.map((p) => (
                        <span key={p.id} className="text-gold text-xs font-semibold">🏆 {p.player_detail?.nickname}</span>
                      ))}
                      {others.map((p) => (
                        <span key={p.id} className="text-white/50 text-xs">· {p.player_detail?.nickname}</span>
                      ))}
                    </div>
                    <p className="text-white/30 text-xs">
                      By {m.submitted_by_name} · {new Date(m.submitted_at).toLocaleDateString("en-PH")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <Link to={`/matches/${m.id}`} className="btn-cyan text-xs py-1.5 px-3">View</Link>
                    {m.status === "Pending" && (
                      <>
                        <button
                          onClick={() => handleApprove(m.id)}
                          disabled={busy === m.id}
                          className="btn-success text-xs py-1.5 px-3"
                        >
                          {busy === m.id ? "…" : "✅ Approve"}
                        </button>
                        <button
                          onClick={() => handleDecline(m.id)}
                          disabled={busy === m.id}
                          className="btn-danger text-xs py-1.5 px-3"
                        >
                          {busy === m.id ? "…" : "❌ Decline"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
