import { useState } from "react";

function TeamPhoto({ team, size = 6 }) {
  const s = `w-${size} h-${size}`;
  return (
    <div className={`${s} rounded-lg overflow-hidden border border-white/10 shrink-0 bg-navy-700 flex items-center justify-center`}>
      {team?.photo
        ? <img src={team.photo} alt={team.name} className="w-full h-full object-cover" />
        : <span className="text-white/20 text-xs">🛡️</span>}
    </div>
  );
}

function MembersPopup({ team, onClose }) {
  return (
    <div className="absolute z-50 top-full mt-1 left-0 w-52 bg-navy-800 border border-cyan/30 rounded-xl shadow-cyan overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-white/10">
        <TeamPhoto team={team} size={6} />
        <span className="font-game font-bold text-cyan text-xs uppercase tracking-wider truncate flex-1">{team.name}</span>
        <button onClick={(e) => { e.stopPropagation(); onClose(); }} className="text-white/30 hover:text-white text-sm shrink-0">✕</button>
      </div>
      <ul className="py-1">
        {team.members?.length === 0 && (
          <li className="px-3 py-2 text-white/30 text-xs italic">No members.</li>
        )}
        {team.members?.map((m) => (
          <li key={m.id} className="flex items-center gap-2 px-3 py-2 hover:bg-white/5">
            <div className="w-6 h-6 rounded-full overflow-hidden border border-white/10 shrink-0">
              {m.player_detail?.photo
                ? <img src={m.player_detail.photo} alt="" className="w-full h-full object-cover" />
                : <div className="w-full h-full bg-navy-600 flex items-center justify-center text-white/40 text-xs font-bold">
                    {m.player_detail?.nickname?.[0]}
                  </div>}
            </div>
            <span className="text-white/70 text-xs font-game truncate">{m.player_detail?.nickname}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TeamSlot({ team, slot, isWinner, isBye, swapMode, isAdmin, onSwap, swapSelection, matchId }) {
  const [showMembers, setShowMembers] = useState(false);
  const selected = swapSelection?.matchId === matchId && swapSelection?.slot === slot;

  const handleClick = (e) => {
    e.stopPropagation();
    if (swapMode && isAdmin) {
      onSwap(slot, team);
    } else if (team) {
      setShowMembers(!showMembers);
    }
  };

  return (
    <div className="relative">
      <div
        onClick={handleClick}
        className={`flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all duration-150 ${
          team ? "cursor-pointer" : "cursor-default"
        } ${
          isWinner
            ? "bg-gold/15 border border-gold/40 hover:border-gold/60"
            : isBye
            ? "bg-cyan/5 border border-cyan/20"
            : team
            ? "bg-navy-700/60 border border-white/10 hover:border-cyan/30"
            : "bg-navy-700/40 border border-white/5"
        } ${swapMode && isAdmin && team ? "hover:border-cyan/50" : ""}
          ${selected ? "border-cyan ring-1 ring-cyan/50" : ""}`}
      >
        {team ? (
          <>
            {/* Team photo */}
            <TeamPhoto team={team} size={6} />

            {/* Team name */}
            <span className={`text-xs font-game font-semibold truncate flex-1 ${
              isWinner ? "text-gold" : "text-white/90"
            }`}>
              {team.name}
            </span>

            {isWinner && <span className="text-gold text-xs shrink-0">🏆</span>}
            {isBye    && <span className="text-cyan/50 text-xs shrink-0">BYE</span>}
            {!swapMode && <span className="text-white/20 text-xs shrink-0">▾</span>}
          </>
        ) : (
          <span className="text-white/20 text-xs font-game italic pl-1">TBD</span>
        )}
      </div>

      {showMembers && team && !swapMode && (
        <MembersPopup team={team} onClose={() => setShowMembers(false)} />
      )}
    </div>
  );
}

function MatchCard({ match, onSelectMatch, isAdmin, swapMode, onSwapSlot, swapSelection }) {
  const isPending  = match.status === "Pending";
  const hasTeams   = match.team_a_detail && match.team_b_detail;
  const canDeclare = isAdmin && isPending && hasTeams && !match.is_bye;

  const aIsWinner = match.winner != null && match.winner === match.team_a;
  const bIsWinner = match.winner != null && match.winner === match.team_b;

  return (
    <div className={`w-52 rounded-xl border overflow-visible transition-all duration-200 ${
      match.status === "Completed"
        ? "border-white/10 bg-navy-800/80"
        : "border-white/10 bg-navy-800 hover:border-white/20"
    }`}>
      <div className="flex flex-col gap-1 p-2">
        <TeamSlot
          team={match.team_a_detail} slot="a"
          isWinner={aIsWinner} isBye={match.is_bye && !match.team_b}
          swapMode={swapMode} isAdmin={isAdmin}
          onSwap={(slot, team) => onSwapSlot(match.id, slot, team)}
          swapSelection={swapSelection} matchId={match.id}
        />
        <div className="text-center text-white/20 text-xs font-game">— VS —</div>
        <TeamSlot
          team={match.team_b_detail} slot="b"
          isWinner={bIsWinner} isBye={match.is_bye && !match.team_a}
          swapMode={swapMode} isAdmin={isAdmin}
          onSwap={(slot, team) => onSwapSlot(match.id, slot, team)}
          swapSelection={swapSelection} matchId={match.id}
        />
      </div>

      {canDeclare && (
        <button
          onClick={() => onSelectMatch(match)}
          className="w-full py-1.5 text-xs font-game font-semibold bg-cyan/10 text-cyan border-t border-cyan/20 hover:bg-cyan/20 transition-all"
        >
          Declare Winner
        </button>
      )}
    </div>
  );
}

export default function BracketView({ matches, isAdmin, onSelectMatch, swapMode, onSwapSlot, swapSelection }) {
  if (!matches || matches.length === 0) {
    return <p className="text-white/30 text-center py-10 font-game">Bracket not generated yet.</p>;
  }

  const rounds = {};
  matches.forEach((m) => {
    if (!rounds[m.round_number]) rounds[m.round_number] = [];
    rounds[m.round_number].push(m);
  });

  const roundNumbers = Object.keys(rounds).map(Number).sort((a, b) => a - b);
  const totalRounds  = roundNumbers.length;

  const roundLabel = (n) => {
    if (n === totalRounds)     return "🏆 Final";
    if (n === totalRounds - 1) return "Semi-Finals";
    if (n === totalRounds - 2) return "Quarter-Finals";
    return `Round ${n}`;
  };

  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex gap-8 min-w-max items-start pt-4 px-2">
        {roundNumbers.map((rnd) => (
          <div key={rnd} className="flex flex-col gap-2">
            <div className="text-center mb-3">
              <span className={`font-game font-bold text-sm uppercase tracking-wider ${
                rnd === totalRounds ? "text-gold text-glow-gold" : "text-cyan/70"
              }`}>
                {roundLabel(rnd)}
              </span>
            </div>
            <div
              className="flex flex-col"
              style={{
                gap: `${Math.pow(2, rnd - 1) * 16 + (Math.pow(2, rnd - 1) - 1) * 8}px`,
                paddingTop: `${(Math.pow(2, rnd - 1) - 1) * 4}px`,
              }}
            >
              {rounds[rnd].map((match) => (
                <MatchCard
                  key={match.id} match={match}
                  isAdmin={isAdmin} onSelectMatch={onSelectMatch}
                  swapMode={swapMode} onSwapSlot={onSwapSlot} swapSelection={swapSelection}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
