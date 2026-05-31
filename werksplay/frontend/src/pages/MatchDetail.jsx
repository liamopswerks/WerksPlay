import { useEffect, useState } from "react";
import { useParams }           from "react-router-dom";
import { getMatch }            from "../api/matches";
import StatusBadge             from "../components/common/StatusBadge";
import CommentSection          from "../components/comments/CommentSection";
import Spinner                 from "../components/common/Spinner";

export default function MatchDetail() {
  const { id }                = useParams();
  const [match, setMatch]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMatch(id).then((r) => setMatch(r.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner size="lg" />;
  if (!match)  return <p className="text-white/30 text-center py-20">Match not found.</p>;

  const winners = match.participants?.filter((p) => p.is_winner) ?? [];
  const others  = match.participants?.filter((p) => !p.is_winner) ?? [];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card-cyan mb-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h1 className="font-game font-bold text-2xl text-cyan">
            🎮 {match.game_detail?.name}
          </h1>
          <StatusBadge status={match.status} />
        </div>

        {/* Proof image */}
        {match.proof_image && (
          <div className="mb-5 rounded-xl overflow-hidden border border-white/10">
            <img src={match.proof_image} alt="Proof" className="w-full object-cover max-h-72" />
          </div>
        )}

        {/* Players */}
        <div className="mb-5">
          <p className="text-white/40 text-xs font-game uppercase tracking-wider mb-3">🏆 Winners</p>
          <div className="flex flex-wrap gap-2">
            {winners.map((p) => (
              <span key={p.id} className="px-3 py-1.5 rounded-lg bg-gold/10 border border-gold/30 text-gold text-sm font-semibold">
                🏆 {p.player_detail?.nickname}
              </span>
            ))}
          </div>
        </div>

        {others.length > 0 && (
          <div className="mb-5">
            <p className="text-white/40 text-xs font-game uppercase tracking-wider mb-3">👥 Other Participants</p>
            <div className="flex flex-wrap gap-2">
              {others.map((p) => (
                <span key={p.id} className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white/60 text-sm">
                  {p.player_detail?.nickname}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Meta */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-navy-700 rounded-lg p-3">
            <p className="text-white/30 text-xs mb-1">Submitted by</p>
            <p className="text-white/80">{match.submitted_by_name}</p>
          </div>
          <div className="bg-navy-700 rounded-lg p-3">
            <p className="text-white/30 text-xs mb-1">Submitted at</p>
            <p className="text-white/80">
              {new Date(match.submitted_at).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })}
            </p>
          </div>
          {match.approved_at && (
            <div className="bg-navy-700 rounded-lg p-3">
              <p className="text-white/30 text-xs mb-1">Approved at</p>
              <p className="text-white/80">
                {new Date(match.approved_at).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })}
              </p>
            </div>
          )}
        </div>

        {match.notes && (
          <div className="mt-4 bg-navy-700 rounded-lg p-3">
            <p className="text-white/30 text-xs mb-1">Notes</p>
            <p className="text-white/70 text-sm">{match.notes}</p>
          </div>
        )}
      </div>

      {/* Comments */}
      <div className="card-cyan">
        <CommentSection model="match" objectId={match.id} />
      </div>
    </div>
  );
}
