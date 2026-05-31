import { Link } from "react-router-dom";
import StatusBadge from "../common/StatusBadge";

export default function MatchCard({ match }) {
  const winners = match.participants?.filter((p) => p.is_winner) ?? [];
  const others  = match.participants?.filter((p) => !p.is_winner) ?? [];

  return (
    <Link
      to={`/matches/${match.id}`}
      className="card-cyan block hover:border-cyan/60 hover:shadow-cyan transition-all duration-200 group"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="font-game font-bold text-sm text-cyan uppercase tracking-wider">
          🎮 {match.game_detail?.name ?? "Unknown Game"}
        </span>
        <StatusBadge status={match.status} />
      </div>

      {/* Players */}
      <div className="flex flex-wrap gap-2 mb-3">
        {winners.map((p) => (
          <span key={p.id} className="flex items-center gap-1 px-2 py-1 rounded bg-gold/10 border border-gold/30 text-gold text-xs font-semibold">
            🏆 {p.player_detail?.nickname ?? "?"}
          </span>
        ))}
        {others.map((p) => (
          <span key={p.id} className="flex items-center gap-1 px-2 py-1 rounded bg-white/5 border border-white/10 text-white/60 text-xs">
            {p.player_detail?.nickname ?? "?"}
          </span>
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-white/30">
        <span>Submitted by {match.submitted_by_name}</span>
        <span>{new Date(match.submitted_at).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })}</span>
      </div>
    </Link>
  );
}
