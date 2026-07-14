import { useEffect, useState }        from "react";
import { useParams, Link }            from "react-router-dom";
import { getTournament, deleteTeam, removeMember, addMember } from "../api/tournaments";
import { getAllActivePlayers }         from "../api/players";
import BracketView                    from "../components/tournaments/BracketView";
import TeamCard                       from "../components/tournaments/TeamCard";
import Spinner                        from "../components/common/Spinner";

const STATUS_STYLES = {
  "Registration": "badge-completed",
  "In Progress":  "badge-pending",
  "Completed":    "badge-approved",
};

export default function TournamentDetail() {
  const { id }                   = useParams();
  const [tournament, setT]       = useState(null);
  const [allPlayers, setAllPlayers] = useState([]);
  const [loading,    setLoading] = useState(true);
  const [tab,        setTab]     = useState("bracket");
  const [error,      setError]   = useState("");

  const reload = () =>
    getTournament(id).then((r) => setT(r.data)).finally(() => setLoading(false));

  useEffect(() => {
    reload();
    getAllActivePlayers().then((r) => setAllPlayers(r.data.results ?? r.data));
  }, [id]);

  const handleDeleteTeam = async (teamId) => {
    if (!window.confirm("Delete this team? This cannot be undone.")) return;
    setError("");
    try {
      await deleteTeam(id, teamId);
      reload();
    } catch (err) {
      setError(err.response?.data?.detail ?? "Failed to delete team.");
    }
  };

  const handleRemoveMember = async (teamId, memberId) => {
    if (!window.confirm("Remove this player from the team?")) return;
    setError("");
    try {
      await removeMember(id, teamId, memberId);
      reload();
    } catch (err) {
      setError(err.response?.data?.detail ?? "Failed to remove member.");
    }
  };

  const handleAddMember = async (teamId, playerId) => {
    await addMember(id, teamId, playerId);
    reload();
  };

  if (loading) return <Spinner size="lg" />;
  if (!tournament) return <p className="text-white/30 text-center py-20">Tournament not found.</p>;

  const isRegistration = tournament.status === "Registration";

  return (
    <div>
      {/* Header */}
      <div className="card-cyan mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-game font-bold text-3xl text-white text-glow-cyan">{tournament.name}</h1>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <span className="text-white/40 text-sm font-game">🕹️ {tournament.game_detail?.name}</span>
              <span className="text-white/40 text-sm font-game">👥 {tournament.team_size}v{tournament.team_size}</span>
              <span className="text-white/40 text-sm font-game">{tournament.team_count} teams</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`${STATUS_STYLES[tournament.status]} font-game`}>
              {tournament.status}
            </span>
            {isRegistration && (
              <Link to={`/tournaments/${id}/register`} className="btn-gold text-sm">
                + Register Team
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="mb-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
          ⚠️ {error}
          <button onClick={() => setError("")} className="ml-auto text-red-400/50 hover:text-red-400">✕</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {["bracket", "teams"].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-xs font-game font-semibold uppercase tracking-wider border transition-all duration-200 ${
              tab === t ? "bg-cyan/15 text-cyan border-cyan/40" : "text-white/40 border-white/10 hover:text-white"
            }`}
          >
            {t === "bracket" ? "🏆 Bracket" : `👥 Teams (${tournament.team_count})`}
          </button>
        ))}
      </div>

      {tab === "bracket" && (
        <div className="card-cyan overflow-hidden">
          {tournament.matches.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-4xl mb-3">🏆</p>
              <p className="font-game font-bold text-white/50">Bracket not generated yet.</p>
              {isRegistration && (
                <p className="text-white/30 text-sm mt-2">
                  {tournament.team_count} team{tournament.team_count !== 1 ? "s" : ""} registered.
                  Admin will generate the bracket when ready.
                </p>
              )}
            </div>
          ) : (
            <BracketView matches={tournament.matches} isAdmin={false} />
          )}
        </div>
      )}

      {tab === "teams" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tournament.teams.length === 0 && (
            <p className="col-span-full text-white/30 text-center py-10">No teams registered yet.</p>
          )}
          {tournament.teams.map((team) => (
            <TeamCard
              key={team.id}
              team={team}
              teamSize={tournament.team_size}
              registrationOpen={isRegistration}
              onDelete={handleDeleteTeam}
              onRemoveMember={handleRemoveMember}
              onAddMember={handleAddMember}
              allPlayers={allPlayers}
            />
          ))}
        </div>
      )}
    </div>
  );
}
