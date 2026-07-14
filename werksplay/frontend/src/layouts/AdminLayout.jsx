import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const ADMIN_LINKS = [
  { to: "/admin",                label: "Dashboard",   icon: "📊" },
  { to: "/admin/matches",        label: "Matches",     icon: "🎮" },
  { to: "/admin/sidequests",     label: "Side Quests", icon: "⚔️" },
  { to: "/admin/games",          label: "Games",       icon: "🕹️" },
  { to: "/admin/tournaments",    label: "Tournaments", icon: "🏆" },
  { to: "/players/manage",       label: "Players",     icon: "👥" },
];

export default function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-navy bg-grid flex">
      {/* ── Sidebar ─────────────────────────────────────────── */}
      <aside className="w-56 shrink-0 bg-navy-800 border-r border-white/10 flex flex-col">
        {/* Logo */}
        <div className="h-16 flex items-center px-5 border-b border-white/10">
          <Link to="/admin" className="font-game font-bold text-white text-sm">
            🏆 <span className="text-cyan">ADMIN</span>
          </Link>
        </div>

        {/* Nav links */}
        <nav className="flex-1 py-4 flex flex-col gap-1 px-3">
          {ADMIN_LINKS.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/admin"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-game font-semibold transition-all duration-200 ` +
                (isActive
                  ? "bg-cyan/10 text-cyan border border-cyan/30"
                  : "text-white/50 hover:text-white hover:bg-white/5")
              }
            >
              <span>{icon}</span> {label}
            </NavLink>
          ))}
        </nav>

        {/* Bottom: user info + logout */}
        <div className="p-3 border-t border-white/10 space-y-1">
          {/* Logged-in user badge */}
          {user && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-cyan/5 border border-cyan/10 mb-1">
              <div className="w-6 h-6 rounded-full bg-cyan/20 flex items-center justify-center text-cyan text-xs font-bold font-game shrink-0">
                {user.username?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-cyan text-xs font-semibold truncate">{user.username}</p>
                <p className="text-white/30 text-xs">Staff</p>
              </div>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 text-red-400/70 hover:text-red-400 hover:bg-red-500/10 text-xs px-3 py-2 rounded-lg transition-all duration-200 font-game font-semibold"
          >
            🚪 Logout
          </button>

          <Link
            to="/"
            className="flex items-center gap-2 text-white/20 hover:text-white/50 text-xs px-3 py-2 rounded-lg transition"
          >
            ← Back to site
          </Link>
        </div>
      </aside>

      {/* ── Main content ────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-h-screen">
        <header className="h-16 bg-navy-800/80 border-b border-white/10 flex items-center justify-between px-6">
          <span className="font-game text-white/50 text-sm uppercase tracking-widest">
            Admin Panel
          </span>
          {user && (
            <span className="text-white/30 text-xs font-game">
              Logged in as <span className="text-cyan">{user.username}</span>
            </span>
          )}
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
