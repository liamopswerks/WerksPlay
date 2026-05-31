import { useLeaderboard }     from "../hooks/useLeaderboard";
import LeaderboardTable       from "../components/leaderboard/LeaderboardTable";
import Spinner                from "../components/common/Spinner";
import PageTitle              from "../components/common/PageTitle";
import { useNotifications }   from "../websocket/NotificationContext";
import { useEffect, useState } from "react";

export default function Leaderboard() {
  const { data, loading }   = useLeaderboard();
  const { lastEvent }       = useNotifications();
  const [pulse, setPulse]   = useState(false);

  useEffect(() => {
    if (lastEvent?.event === "leaderboard_updated") {
      setPulse(true);
      setTimeout(() => setPulse(false), 2000);
    }
  }, [lastEvent]);

  return (
    <div>
      <PageTitle icon="📊" title="LEADERBOARD" sub="Rankings update in real-time after every approved match." />

      {pulse && (
        <div className="mb-4 px-4 py-2 rounded-lg bg-cyan/10 border border-cyan/30 text-cyan text-sm font-semibold flex items-center gap-2 animate-pulse">
          ⚡ Leaderboard updated!
        </div>
      )}

      <div className="card-cyan">
        {/* Period badge */}
        <div className="flex items-center justify-between mb-6">
          <span className="text-white/40 text-xs font-game uppercase tracking-wider">All-time standings</span>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-700 border border-white/10 text-white/60 text-xs font-game">
            📅 Live
          </div>
        </div>

        {loading ? <Spinner /> : <LeaderboardTable data={data} />}
      </div>
    </div>
  );
}
