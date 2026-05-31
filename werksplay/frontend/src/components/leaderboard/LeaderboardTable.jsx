import { Link } from "react-router-dom";

const RANK_STYLES = {
  1: { badge: "🥇", row: "bg-gold/5 border-gold/20" },
  2: { badge: "🥈", row: "bg-white/5 border-white/10" },
  3: { badge: "🥉", row: "bg-orange-900/10 border-orange-500/20" },
};

export default function LeaderboardTable({ data }) {
  if (!data.length) {
    return <p className="text-white/30 text-center py-10">No players yet.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-white/10">
            <th className="text-left py-3 px-4 text-xs font-game text-cyan uppercase tracking-wider w-16">Rank</th>
            <th className="text-left py-3 px-4 text-xs font-game text-cyan uppercase tracking-wider">Player</th>
            <th className="text-center py-3 px-4 text-xs font-game text-gold uppercase tracking-wider">
              ⭐ Total Points
            </th>
            <th className="text-center py-3 px-4 text-xs font-game text-purple uppercase tracking-wider">
              🎮 Played
            </th>
            <th className="text-center py-3 px-4 text-xs font-game text-green-400 uppercase tracking-wider">
              🏆 Wins
            </th>
            <th className="text-center py-3 px-4 text-xs font-game text-red-400 uppercase tracking-wider">
              ✖ Losses
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => {
            const style = RANK_STYLES[row.rank] ?? { badge: row.rank, row: "border-white/5" };
            return (
              <tr
                key={row.player_id}
                className={`border border-transparent ${style.row} hover:bg-white/5 transition-all duration-150 rounded-xl mb-1`}
              >
                <td className="py-4 px-4">
                  <span className="font-game font-bold text-lg text-white/70">
                    {typeof style.badge === "string" && style.badge.startsWith("�")
                      ? style.badge
                      : <span className="text-white/50">{row.rank}</span>}
                  </span>
                </td>
                <td className="py-4 px-4">
                  <Link to={`/players/${row.player_id}`} className="flex items-center gap-3 group">
                    <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/10 group-hover:border-cyan/50 transition shrink-0">
                      {row.photo
                        ? <img src={row.photo} alt={row.nickname} className="w-full h-full object-cover" />
                        : <div className="w-full h-full bg-navy-600 flex items-center justify-center text-white/40 text-sm font-bold">
                            {row.nickname?.[0]?.toUpperCase()}
                          </div>}
                    </div>
                    <div>
                      <div className="font-game font-semibold text-white group-hover:text-cyan transition">{row.nickname}</div>
                      <div className="text-xs text-white/30">{row.department}</div>
                    </div>
                  </Link>
                </td>
                <td className="py-4 px-4 text-center">
                  <span className="font-game font-bold text-xl text-gold text-glow-gold">
                    {row.total_points.toLocaleString()}
                  </span>
                </td>
                <td className="py-4 px-4 text-center font-game font-semibold text-purple text-lg">
                  {row.matches_played}
                </td>
                <td className="py-4 px-4 text-center font-game font-semibold text-green-400 text-lg">
                  {row.wins}
                </td>
                <td className="py-4 px-4 text-center font-game font-semibold text-red-400 text-lg">
                  {row.losses}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
