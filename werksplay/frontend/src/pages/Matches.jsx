import { useState, useMemo } from "react";
import { useMatches }        from "../hooks/useMatches";
import MatchCard             from "../components/matches/MatchCard";
import FilterTabs            from "../components/common/FilterTabs";
import Spinner               from "../components/common/Spinner";
import PageTitle             from "../components/common/PageTitle";
import { Link }              from "react-router-dom";

const FILTERS = [
  { label: "All",      value: "" },
  { label: "Pending",  value: "Pending" },
  { label: "Approved", value: "Approved" },
  { label: "Declined", value: "Declined" },
];

export default function Matches() {
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const { data, loading }   = useMatches(filter);

  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    return data.filter((m) => {
      const game        = m.game_detail?.name?.toLowerCase() ?? "";
      const submittedBy = m.submitted_by_name?.toLowerCase() ?? "";
      const players     = (m.participants ?? [])
        .map((p) => p.player_detail?.nickname?.toLowerCase() ?? "")
        .join(" ");
      return game.includes(q) || submittedBy.includes(q) || players.includes(q);
    });
  }, [data, search]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <PageTitle icon="🎮" title="MATCH ARCHIVE" />
        <Link to="/submit-match" className="btn-purple">+ Submit Match</Link>
      </div>

      <FilterTabs options={FILTERS} active={filter} onChange={setFilter} />

      {/* Search */}
      <div className="relative mb-6">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30">🔍</span>
        <input
          className="input pl-9"
          placeholder="Search by game, player, or submitted by…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition"
          >✕</button>
        )}
      </div>

      {loading ? <Spinner /> : (
        <>
          {search && (
            <p className="text-white/30 text-xs mb-4 font-game">
              {filtered.length} result{filtered.length !== 1 ? "s" : ""} for "{search}"
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((m) => <MatchCard key={m.id} match={m} />)}
            {filtered.length === 0 && (
              <p className="col-span-full text-white/30 text-center py-10">
                {search ? `No matches found for "${search}".` : "No matches found."}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
