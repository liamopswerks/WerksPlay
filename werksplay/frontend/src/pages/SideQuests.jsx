import { useState, useMemo }  from "react";
import { useSideQuests }      from "../hooks/useSideQuests";
import SideQuestCard          from "../components/sidequests/SideQuestCard";
import FilterTabs             from "../components/common/FilterTabs";
import Spinner                from "../components/common/Spinner";
import PageTitle              from "../components/common/PageTitle";
import { Link }               from "react-router-dom";

const FILTERS = [
  { label: "All",                value: "" },
  { label: "Pending",            value: "Pending" },
  { label: "Approved",           value: "Approved" },
  { label: "Completion Pending", value: "Completion Pending" },
  { label: "Declined",           value: "Declined" },
  { label: "Completed",          value: "Completed" },
];

export default function SideQuests() {
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const { data, loading }   = useSideQuests(filter);

  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    return data.filter((quest) => {
      const player = quest.player_detail?.nickname?.toLowerCase() ?? "";
      const game   = quest.game_detail?.name?.toLowerCase() ?? "";
      const goal   = quest.goal?.toLowerCase() ?? "";
      return player.includes(q) || game.includes(q) || goal.includes(q);
    });
  }, [data, search]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <PageTitle icon="⚔️" title="SIDE QUESTS" />
        <Link to="/submit-sidequest" className="btn-cyan">+ Request Quest</Link>
      </div>

      <FilterTabs options={FILTERS} active={filter} onChange={setFilter} />

      {/* Search */}
      <div className="relative mb-6">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30">🔍</span>
        <input
          className="input pl-9"
          placeholder="Search by player, game, or goal…"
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
            {filtered.map((q) => <SideQuestCard key={q.id} quest={q} />)}
            {filtered.length === 0 && (
              <p className="col-span-full text-white/30 text-center py-10">
                {search ? `No side quests found for "${search}".` : "No side quests found."}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
