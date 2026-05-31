import { useState, useEffect }        from "react";
import { useNavigate, useLocation }   from "react-router-dom";
import { useAuth }                    from "../auth/AuthContext";

export default function AdminLogin() {
  const navigate              = useNavigate();
  const location              = useLocation();
  const { user, loading, login } = useAuth();

  const [username, setUser]   = useState("");
  const [password, setPass]   = useState("");
  const [error, setError]     = useState("");
  const [busy, setBusy]       = useState(false);

  // If already logged in as staff, go straight to admin
  useEffect(() => {
    if (!loading && user && user.is_staff) {
      const dest = location.state?.from?.pathname ?? "/admin";
      navigate(dest, { replace: true });
    }
  }, [user, loading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(username, password);
      // AuthContext.login fetches /me; useEffect above will redirect
    } catch (err) {
      const status = err.response?.status;
      if (status === 401 || status === 403) {
        setError("Invalid username or password.");
      } else {
        setError("Server error. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy bg-grid flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🏆</div>
          <h1 className="font-game font-bold text-2xl text-white uppercase tracking-wider">
            ADMIN <span className="text-cyan text-glow-cyan">LOGIN</span>
          </h1>
          <p className="text-white/30 text-xs mt-2">Staff access only</p>
        </div>

        {/* Card */}
        <form onSubmit={handleSubmit} className="card-cyan space-y-4">
          {error && (
            <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
              ⚠️ {error}
            </div>
          )}

          <div>
            <label className="block text-white/50 text-xs font-game uppercase tracking-wider mb-1.5">
              Username
            </label>
            <input
              className="input"
              placeholder="admin"
              value={username}
              onChange={(e) => setUser(e.target.value)}
              autoComplete="username"
              autoFocus
              required
            />
          </div>

          <div>
            <label className="block text-white/50 text-xs font-game uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              className="input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPass(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="btn-gold w-full justify-center py-3 mt-2 text-base"
          >
            {busy ? "Logging in…" : "LOGIN →"}
          </button>
        </form>

        <p className="text-center mt-6">
          <a href="/" className="text-white/20 hover:text-white/50 text-xs transition">
            ← Back to public site
          </a>
        </p>
      </div>
    </div>
  );
}
