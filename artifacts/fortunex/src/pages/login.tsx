import { useState } from "react";
import { useLocation } from "wouter";

const GOLD = "#C9A227";
const API = `${import.meta.env.BASE_URL}api/users`;

export default function Login() {
  const [, navigate] = useLocation();
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPw,   setShowPw]   = useState(false);
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) { setError("Please enter your email and password."); return; }
    setLoading(true);
    try {
      const res  = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();

      if (!res.ok) { setError(data.error || "Login failed."); setLoading(false); return; }

      /* persist session */
      sessionStorage.setItem("glamour_user", JSON.stringify(data.user));

      /* route by status */
      const { paymentStatus, verificationStatus } = data.user;
      if (paymentStatus === "Paid") {
        navigate("/dashboard");
      } else if (verificationStatus === "receipt_submitted") {
        navigate("/payment-pending");
      } else {
        navigate("/coming-soon");
      }
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #020617 0%, #0b1220 50%, #0c0900 100%)" }}
    >
      {/* background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full opacity-10"
          style={{ background: `radial-gradient(ellipse, ${GOLD}, transparent 70%)`, filter: "blur(80px)" }} />
      </div>

      <div className="relative w-full max-w-md">
        {/* logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-5 shadow-2xl"
            style={{ background: `linear-gradient(135deg, ${GOLD}, #b8911f)` }}>
            <span className="text-2xl font-black text-[#020617]">G</span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Welcome Back</h1>
          <p className="text-white/40 text-sm mt-2">Sign in to your Glamour account</p>
        </div>

        {/* card */}
        <div
          className="rounded-3xl p-8 shadow-2xl border border-white/[0.07]"
          style={{ background: "rgba(15,23,42,0.85)", backdropFilter: "blur(24px)" }}
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* email */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-white/35 mb-2">
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className="w-full rounded-xl px-4 py-3.5 text-sm text-white placeholder-white/20 outline-none transition-all focus:ring-2"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  fontFamily: "Poppins, sans-serif",
                  // @ts-ignore
                  "--tw-ring-color": GOLD,
                }}
              />
            </div>

            {/* password */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-white/35 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className="w-full rounded-xl px-4 py-3.5 pr-12 text-sm text-white placeholder-white/20 outline-none transition-all"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    fontFamily: "Poppins, sans-serif",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors text-xs font-semibold"
                >
                  {showPw ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>

            {/* error */}
            {error && (
              <div className="flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm"
                style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#fca5a5" }}>
                <span className="mt-0.5 flex-shrink-0">⚠</span>
                <span>{error}</span>
              </div>
            )}

            {/* submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl font-black text-sm tracking-wide transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${GOLD}, #b8911f)`,
                color: "#020617",
                fontFamily: "Poppins, sans-serif",
                boxShadow: `0 8px 32px rgba(201,162,39,0.3)`,
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="32" strokeDashoffset="12" />
                  </svg>
                  Signing in…
                </span>
              ) : "Sign In"}
            </button>
          </form>

          {/* footer */}
          <div className="mt-6 pt-6 border-t border-white/[0.06] text-center space-y-3">
            <p className="text-white/35 text-xs">
              Don't have an account?{" "}
              <a href="/register" className="font-bold hover:opacity-80 transition-opacity" style={{ color: GOLD }}>
                Register here
              </a>
            </p>
          </div>
        </div>

        <p className="text-center text-white/15 text-xs mt-8">
          © 2025 Glamour Platform. All rights reserved.
        </p>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;900&display=swap');
        body { font-family: 'Poppins', sans-serif; }
      `}</style>
    </div>
  );
}
