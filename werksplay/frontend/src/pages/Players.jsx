import { useState, useEffect } from "react";
import { getPlayers }    from "../api/players";
import PlayerCard        from "../components/players/PlayerCard";
import Spinner           from "../components/common/Spinner";
import PageTitle         from "../components/common/PageTitle";

export default function Players() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState("");

  useEffect(() => {
    getPlayers().then((r) => setPlayers(r.data.results ?? r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = players.filter((p) =>
    p.nickname.toLowerCase().includes(search.toLowerCase()) ||
    p.fullname.toLowerCase().includes(search.toLowerCase()) ||
    p.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageTitle icon="👥" title="PLAYERS" sub="Browse all active club members." />

      <input
        className="input mb-6 max-w-sm"
        placeholder="Search players…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? <Spinner /> : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map((p) => <PlayerCard key={p.id} player={p} />)}
          {filtered.length === 0 && (
            <p className="col-span-full text-white/30 text-center py-10">No players found.</p>
          )}
        </div>
      )}
    </div>
  );
}
