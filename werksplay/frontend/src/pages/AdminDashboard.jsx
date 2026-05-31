import { useEffect, useState } from "react";
import { Link }                from "react-router-dom";
import { getMatches }          from "../api/matches";
import { getSideQuests }       from "../api/sidequests";
import { getPlayers }          from "../api/players";
import StatCard                from "../components/common/StatCard";
import Spinner                 from "../components/common/Spinner";

export default function AdminDashboard() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAll = () => {
    setLoading(true);
    Promise.all([
      getMatches("Pending"),
      getSideQuests("Pending"),
      getSideQuests("Completion Pending"),
      getMatches(),
      getPlayers(),
    ]).then(([pm, pq, cpq, am, pl]) => {
      setStats({
        pendingMatches:         (pm.data.results  ?? pm.data).length,
        pendingQuests:          (pq.data.results  ?? pq.data).length,
        completionPendingCount: (cpq.data.results ?? cpq.data).length,
        totalMatches:           (am.data.results  ?? am.data).length,
        totalPlayers:           (pl.data.results  ?? pl.data).length,
      });
    }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  if (loading) return <Spinner />;

  return (
    <div className="space-y-8">
      <h1 className="font-game font-bold text-2xl text-white">📊 Dashboard</h1>

      {/* ── Stat cards ─────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard label="Pending Matches"     value={stats.pendingMatches}          icon="⏳" color="gold" />
        <StatCard label="Pending Quests"      value={stats.pendingQuests}           icon="⏳" color="purple" />
        <StatCard label="Awaiting Completion" value={stats.completionPendingCount}  icon="🔍" color="cyan" />
        <StatCard label="Total Matches"       value={stats.totalMatches}            icon="🎮" color="cyan" />
        <StatCard label="Total Players"       value={stats.totalPlayers}            icon="👥" color="green" />
      </div>

      {/* ── Quick nav cards ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Match Moderation */}
        <Link
          to="/admin/matches"
          className="card-cyan hover:border-cyan/60 hover:shadow-cyan transition-all duration-200 block text-center py-8"
        >
          <div className="text-4xl mb-3">🎮</div>
          <div className="font-game font-bold text-xl text-white">Match Moderation</div>
          {stats.pendingMatches > 0 ? (
            <div className="mt-2 inline-block px-3 py-1 rounded-full bg-gold/10 border border-gold/30 text-gold text-xs font-semibold">
              {stats.pendingMatches} pending
            </div>
          ) : (
            <div className="mt-2 text-white/20 text-xs font-game">All clear</div>
          )}
        </Link>

        {/* Side Quest Moderation */}
        <Link
          to="/admin/sidequests"
          className="card-purple hover:border-purple/60 hover:shadow-purple transition-all duration-200 block text-center py-8"
        >
          <div className="text-4xl mb-3">⚔️</div>
          <div className="font-game font-bold text-xl text-white">Side Quest Moderation</div>
          {stats.pendingQuests > 0 ? (
            <div className="mt-2 inline-block px-3 py-1 rounded-full bg-gold/10 border border-gold/30 text-gold text-xs font-semibold">
              {stats.pendingQuests} pending
            </div>
          ) : (
            <div className="mt-2 text-white/20 text-xs font-game">All clear</div>
          )}
        </Link>

        {/* Completion Validation */}
        <Link
          to="/admin/sidequests?filter=Completion+Pending"
          className={`block text-center py-8 rounded-xl border transition-all duration-200 ${
            stats.completionPendingCount > 0
              ? "border-orange-500/40 bg-orange-500/5 hover:border-orange-500/70 hover:shadow-[0_0_12px_rgba(249,115,22,0.4)]"
              : "border-white/10 bg-navy-800 hover:border-white/20"
          }`}
        >
          <div className="text-4xl mb-3">🔍</div>
          <div className="font-game font-bold text-xl text-white">Completion Validation</div>
          {stats.completionPendingCount > 0 ? (
            <div className="mt-2 inline-block px-3 py-1 rounded-full bg-orange-500/15 border border-orange-500/40 text-orange-400 text-xs font-semibold">
              {stats.completionPendingCount} awaiting validation
            </div>
          ) : (
            <div className="mt-2 text-white/20 text-xs font-game">All clear</div>
          )}
        </Link>

      </div>
    </div>
  );
}
