import { useState }           from "react";
import { useSideQuests }      from "../hooks/useSideQuests";
import { useSearchParams }    from "react-router-dom";
import { approveSideQuest, declineSideQuest, completeSideQuest } from "../api/sidequests";
import StatusBadge            from "../components/common/StatusBadge";
import FilterTabs             from "../components/common/FilterTabs";
import Spinner                from "../components/common/Spinner";
import { Link }               from "react-router-dom";

const FILTERS = [
  { label: "All",                value: "" },
  { label: "Pending",            value: "Pending" },
  { label: "Approved",           value: "Approved" },
  { label: "Completion Pending", value: "Completion Pending" },
  { label: "Declined",           value: "Declined" },
  { label: "Completed",          value: "Completed" },
];

function parseError(err) {
  const data = err?.response?.data;
  if (!data) return "Something went wrong.";
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;
  if (Array.isArray(data)) return data.join(" ");
  return Object.entries(data).flatMap(([, v]) => (Array.isArray(v) ? v : [v])).join(" ");
}

export default function AdminSideQuests() {
  const [searchParams]               = useSearchParams();
  const initialFilter                = searchParams.get("filter") ?? "Pending";
  const [filter, setFilter]          = useState(initialFilter);
  const { data, loading, refresh }   = useSideQuests(filter);
  const [busy, setBusy]              = useState(null);
  const [errorMap, setErrorMap]      = useState({});

  const setQuestError   = (id, msg) => setErrorMap((p) => ({ ...p, [id]: msg }));
  const clearQuestError = (id)      => setErrorMap((p) => { const n = { ...p }; delete n[id]; return n; });

  const act = (fn, id) => async () => {
    clearQuestError(id);
    setBusy(id);
    try { await fn(id); refresh(); }
    catch (err) { setQuestError(id, parseError(err)); }
    finally { setBusy(null); }
  };

  return (
    <div>
      <h1 className="font-game font-bold text-2xl text-white mb-6">⚔️ Side Quest Moderation</h1>
      <FilterTabs options={FILTERS} active={filter} onChange={setFilter} />

      {loading ? <Spinner /> : (
        <div className="space-y-3">
          {data.length === 0 && (
            <p className="text-white/30 text-center py-10">No quests found.</p>
          )}
          {data.map((q) => (
            <div key={q.id} className={`card-purple flex flex-col gap-3 ${
              q.status === "Completion Pending" ? "border-orange-500/30 bg-orange-500/5" : ""
            }`}>
              {/* Error banner */}
              {errorMap[q.id] && (
                <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                  <span className="shrink-0">⚠️</span>
                  <span>{errorMap[q.id]}</span>
                  <button onClick={() => clearQuestError(q.id)} className="ml-auto shrink-0 hover:text-red-300">✕</button>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1 flex-wrap">
                    <span className="font-game font-bold text-purple">{q.player_detail?.nickname}</span>
                    {q.game_detail && (
                      <span className="text-white/30 text-xs font-game">🕹️ {q.game_detail.name}</span>
                    )}
                    <StatusBadge status={q.status} />
                  </div>
                  <p className="text-white/60 text-sm line-clamp-2 mb-1">{q.goal}</p>

                  {/* Completion proof preview */}
                  {q.status === "Completion Pending" && q.completion_proof_image && (
                    <div className="mt-2 rounded-lg overflow-hidden border border-orange-500/20 max-h-32">
                      <img src={q.completion_proof_image} alt="Completion proof" className="w-full object-cover max-h-32" />
                    </div>
                  )}
                  {q.status === "Completion Pending" && q.completion_notes && (
                    <p className="text-orange-400/70 text-xs mt-1 italic">"{q.completion_notes}"</p>
                  )}

                  <p className="text-white/30 text-xs mt-1">{new Date(q.submitted_at).toLocaleDateString("en-PH")}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <Link to={`/sidequests/${q.id}`} className="btn-purple text-xs py-1.5 px-3">View</Link>

                  {q.status === "Pending" && (
                    <>
                      <button onClick={act(approveSideQuest, q.id)} disabled={busy === q.id} className="btn-success text-xs py-1.5 px-3">
                        {busy === q.id ? "…" : "✅ Approve"}
                      </button>
                      <button onClick={act(declineSideQuest, q.id)} disabled={busy === q.id} className="btn-danger text-xs py-1.5 px-3">
                        {busy === q.id ? "…" : "❌ Decline"}
                      </button>
                    </>
                  )}

                  {q.status === "Approved" && (
                    <button onClick={act(declineSideQuest, q.id)} disabled={busy === q.id} className="btn-danger text-xs py-1.5 px-3">
                      {busy === q.id ? "…" : "❌ Decline"}
                    </button>
                  )}

                  {q.status === "Completion Pending" && (
                    <>
                      <button onClick={act(completeSideQuest, q.id)} disabled={busy === q.id}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-game font-semibold bg-orange-500/15 border border-orange-500/40 text-orange-400 hover:bg-orange-500/25 transition-all duration-200">
                        {busy === q.id ? "…" : "⚡ Award Points"}
                      </button>
                      <button onClick={act(declineSideQuest, q.id)} disabled={busy === q.id} className="btn-danger text-xs py-1.5 px-3">
                        {busy === q.id ? "…" : "❌ Reject"}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
