import { useEffect, useState } from "react";
import { useParams, Link }    from "react-router-dom";
import { getPlayerProfile }   from "../api/players";
import Spinner                from "../components/common/Spinner";
import StatCard               from "../components/common/StatCard";
import MatchCard              from "../components/matches/MatchCard";
import SideQuestCard          from "../components/sidequests/SideQuestCard";

export default function PlayerProfile() {
  const { id }                 = useParams();
  const [data, setData]        = useState(null);
  const [loading, setLoading]  = useState(true);
  const [tab, setTab]          = useState("overview");

  useEffect(() => {
    getPlayerProfile(id)
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner size="lg" />;
  if (!data)   return <p className="text-white/30 text-center py-20">Player not found.</p>;

  const { player, stats, recent_matches, side_quests, timeline } = data;

  const TABS = ["overview", "matches", "sidequests", "timeline"];

  return (
    <div>
      {/* ── Profile header ─────────────────────────────────── */}
      <div className="card-cyan mb-8 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
        <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-cyan/40 shrink-0">
          {player.photo
            ? <img src={player.photo} alt={player.nickname} className="w-full h-full object-cover" />
            : <div className="w-full h-full bg-navy-600 flex items-center justify-center text-cyan text-3xl font-bold font-game">
                {player.nickname?.[0]?.toUpperCase()}
              </div>}
        </div>
        <div className="flex-1">
          <h1 className="font-game font-bold text-3xl text-white text-glow-cyan">{player.nickname}</h1>
          <p className="text-white/40 text-sm">{player.fullname}</p>
          {player.department && (
            <span className="inline-block mt-2 px-3 py-1 rounded-full bg-purple/10 border border-purple/20 text-purple text-xs">
              {player.department}
            </span>
          )}
          {player.bio && <p className="mt-3 text-white/60 text-sm max-w-lg">{player.bio}</p>}
        </div>
        <div className="text-right shrink-0">
          <div className="text-gold font-game font-bold text-4xl text-glow-gold">{stats.total_points.toLocaleString()}</div>
          <div className="text-white/30 text-xs font-game uppercase tracking-wider">Total Points</div>
        </div>
      </div>

      {/* ── Stats ──────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mb-8">
        <StatCard label="Matches"   value={stats.matches_played} icon="🎮" color="purple" />
        <StatCard label="Wins"      value={stats.wins}           icon="🏆" color="green" />
        <StatCard label="Losses"    value={stats.losses}         icon="💀" color="red" />
        <StatCard label="Win Rate"  value={`${stats.win_rate}%`} icon="📈" color="cyan" />
        <StatCard label="Quests"    value={stats.quests_completed} icon="⚔️" color="gold" />
        <StatCard label="Points"    value={stats.total_points}   icon="⭐" color="gold" />
      </div>

      {/* ── Tabs ───────────────────────────────────────────── */}
      <div className="flex gap-2 mb-6">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-xs font-game font-semibold uppercase tracking-wider border transition-all duration-200 ${
              tab === t
                ? "bg-cyan/15 text-cyan border-cyan/40"
                : "text-white/40 border-white/10 hover:text-white"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* ── Tab content ────────────────────────────────────── */}
      {tab === "overview" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Most played with */}
          <div className="card-cyan">
            <h3 className="font-game font-bold text-white/80 uppercase tracking-wider text-sm mb-4">👥 Most Played With</h3>
            {stats.most_played_with.length === 0
              ? <p className="text-white/30 text-sm">No data yet.</p>
              : stats.most_played_with.map((p, i) => (
                  <div key={p.player__id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                    <span className="text-white/70 text-sm">{i + 1}. {p.player__nickname}</span>
                    <span className="text-cyan text-xs font-semibold">{p.games_together} games</span>
                  </div>
                ))
            }
          </div>
          {/* Most played games */}
          <div className="card-cyan">
            <h3 className="font-game font-bold text-white/80 uppercase tracking-wider text-sm mb-4">🎮 Most Played Games</h3>
            {stats.most_played_games.length === 0
              ? <p className="text-white/30 text-sm">No data yet.</p>
              : stats.most_played_games.map((g, i) => (
                  <div key={g.match__game__name} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                    <span className="text-white/70 text-sm">{i + 1}. {g.match__game__name}</span>
                    <span className="text-purple text-xs font-semibold">{g.count} times</span>
                  </div>
                ))
            }
          </div>
        </div>
      )}

      {tab === "matches" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recent_matches.length === 0
            ? <p className="text-white/30 text-sm">No matches yet.</p>
            : recent_matches.map((m) => <MatchCard key={m.id} match={m} />)}
        </div>
      )}

      {tab === "sidequests" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {side_quests.length === 0
            ? <p className="text-white/30 text-sm">No side quests yet.</p>
            : side_quests.map((q) => <SideQuestCard key={q.id} quest={q} />)}
        </div>
      )}

      {tab === "timeline" && (
        <div className="card-cyan space-y-0">
          {timeline.length === 0
            ? <p className="text-white/30 text-sm">No activity yet.</p>
            : timeline.map((entry, i) => (
                <div key={i} className="flex items-start gap-4 py-3 border-b border-white/5 last:border-0">
                  <div className="text-white/20 text-xs w-24 shrink-0 font-game">
                    {new Date(entry.date).toLocaleDateString("en-PH", { month: "short", day: "numeric" })}
                  </div>
                  <div className="flex-1 text-white/70 text-sm">{entry.label}</div>
                  <div className={`text-sm font-game font-bold ${entry.points > 0 ? "text-gold" : "text-red-400"}`}>
                    {entry.points > 0 ? "+" : ""}{entry.points}
                  </div>
                </div>
              ))
          }
        </div>
      )}
    </div>
  );
}
