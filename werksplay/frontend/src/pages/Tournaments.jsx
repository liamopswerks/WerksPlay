import { useEffect, useState } from "react";
import { Link }                from "react-router-dom";
import { getTournaments }      from "../api/tournaments";
import Spinner                 from "../components/common/Spinner";
import FilterTabs              from "../components/common/FilterTabs";
import PageTitle               from "../components/common/PageTitle";

const FILTERS = [
  { label: "All",          value: "" },
  { label: "Registration", value: "Registration" },
  { label: "In Progress",  value: "In Progress" },
  { label: "Completed",    value: "Completed" },
];

const STATUS_STYLES = {
  "Registration": "bg-cyan/10 border-cyan/30 text-cyan",
  "In Progress":  "bg-gold/10 border-gold/30 text-gold",
  "Completed":    "bg-green-500/10 border-green-500/30 text-green-400",
};

export default function Tournaments() {
  const [all,     setAll]     = useState([]);
  const [filter,  setFilter]  = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTournaments()
      .then((r) => setAll(r.data.results ?? r.data))
      .finally(() => setLoading(false));
  }, []);

  const data = filter ? all.filter((t) => t.status === filter) : all;

  return (
    <div>
      <PageTitle icon="🏆" title="TOURNAMENTS" sub="Register your team and compete." />

      <FilterTabs options={FILTERS} active={filter} onChange={setFilter} />

      {loading ? <Spinner /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.length === 0 && (
            <p className="col-span-full text-white/30 text-center py-10">No tournaments found.</p>
          )}
          {data.map((t) => (
            <Link
              key={t.id}
              to={`/tournaments/${t.id}`}
              className="card-cyan hover:border-cyan/60 hover:shadow-cyan transition-all duration-200 block group"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-game font-bold text-white text-lg group-hover:text-cyan transition leading-tight">
                  {t.name}
                </h3>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0 ml-2 ${STATUS_STYLES[t.status]}`}>
                  {t.status}
                </span>
              </div>

              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm">🕹️</span>
                <span className="text-white/60 text-sm font-game">{t.game_detail?.name}</span>
              </div>

              <div className="flex items-center justify-between text-xs text-white/40 font-game">
                <span>👥 {t.team_size}v{t.team_size}</span>
                <span>{t.team_count} team{t.team_count !== 1 ? "s" : ""} registered</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
