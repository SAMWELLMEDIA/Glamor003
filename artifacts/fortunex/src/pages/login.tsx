import { useState, useEffect } from "react";
import { useLocation } from "wouter";

const GOLD = "#9333EA";
const BG   = "#08000F";
const API  = `${import.meta.env.BASE_URL}api/users`;

export default function Login() {
  const [, navigate] = useLocation();
  useEffect(() => {
    document.title = "Velora Member Login — Access Your Daily Earning Dashboard";
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", "Log in to Velora and access all 8 income streams — AI videos, football quizzes, news reading, and more. Every day is a withdrawal day on Velora.");
    return () => { document.title = "Velora — Learn AI Skills. Earn Daily Online | 8 Income Streams, One Fee"; };
  }, []);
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

      sessionStorage.setItem("velora_user", JSON.stringify(data.user));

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
      style={{ background: BG, fontFamily: "Poppins, sans-serif" }}
    >
      {/* subtle gold glow top-centre */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[560px] h-[260px] pointer-events-none"
        style={{
          background: `radial-gradient(ellipse, rgba(147,51,234,0.13), transparent 70%)`,
          filter: "blur(60px)",
        }}
      />

      <div className="relative w-full max-w-md">
        {/* ── Logo ── */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-5 overflow-hidden shadow-xl">
            <img src="/velora-logo.jpeg" alt="Velora" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Welcome Back</h1>
          <p className="text-white/40 text-sm mt-1.5">Sign in to your Velora account</p>
        </div>

        {/* ── Card ── */}
        <div
          className="rounded-3xl overflow-hidden border border-white/[0.07] shadow-2xl"
          style={{ background: "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)" }}
        >
          {/* gold top strip */}
          <div className="h-1" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />

          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Email */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
                  </svg>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    className="w-full rounded-xl pl-10 pr-4 py-3.5 text-sm text-white placeholder-white/20 outline-none transition-colors"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                    onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(147,51,234,0.5)")}
                    onBlur={(e)  => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)")}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2">
                  Password
                </label>
                <div className="relative">
                  <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                  <input
                    type={showPw ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    className="w-full rounded-xl pl-10 pr-16 py-3.5 text-sm text-white placeholder-white/20 outline-none transition-colors"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                    onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(147,51,234,0.5)")}
                    onBlur={(e)  => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold transition-colors text-white/30 hover:text-white/60"
                  >
                    {showPw ? "HIDE" : "SHOW"}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div
                  className="flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm"
                  style={{
                    background: "rgba(239,68,68,0.08)",
                    border: "1px solid rgba(239,68,68,0.2)",
                    color: "#fca5a5",
                  }}
                >
                  <span className="mt-0.5 flex-shrink-0">⚠</span>
                  <span>{error}</span>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl font-black text-sm tracking-wide transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  background: `linear-gradient(135deg, ${GOLD}, #b8911f)`,
                  color: BG,
                  boxShadow: `0 8px 28px rgba(147,51,234,0.28)`,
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

            {/* Footer */}
            <div className="mt-6 pt-6 border-t border-white/[0.06] text-center">
              <p className="text-white/35 text-sm">
                Don't have an account?{" "}
                <a href="/register" className="font-bold hover:opacity-80 transition-opacity" style={{ color: GOLD }}>
                  Register here
                </a>
              </p>
            </div>
          </div>
        </div>

        <p className="text-center text-white/15 text-xs mt-8">
          © 2025 Velora. All rights reserved.
        </p>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;900&display=swap');
        * { font-family: 'Poppins', sans-serif; }
        input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 1000px rgba(255,255,255,0.05) inset !important;
          -webkit-text-fill-color: white !important;
        }
      `}</style>
    </div>
  );
}
