import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { MessageCircle } from "lucide-react";

const GOLD = "#C9A227";

interface GlamourUser {
  fullName: string;
  email: string;
  paymentStatus: string;
  verificationStatus: string | null;
  userKey: string | null;
}

export default function ComingSoon() {
  const [, navigate]  = useLocation();
  const [user, setUser] = useState<GlamourUser | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("glamour_user");
    if (!raw) { navigate("/login"); return; }
    const u = JSON.parse(raw) as GlamourUser;
    /* if already paid, redirect to dashboard */
    if (u.paymentStatus === "Paid") { navigate("/dashboard"); return; }
    /* if receipt submitted, redirect to pending */
    if (u.verificationStatus === "receipt_submitted") { navigate("/payment-pending"); return; }
    setUser(u);
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem("glamour_user");
    navigate("/login");
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden px-4"
      style={{ fontFamily: "Poppins, sans-serif" }}
    >
      {/* background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/main.jpg')" }}
      />
      {/* dark overlay */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(2,6,23,0.82) 0%, rgba(2,6,23,0.92) 100%)" }} />
      {/* gold glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] pointer-events-none"
        style={{ background: `radial-gradient(ellipse, rgba(201,162,39,0.15), transparent 70%)`, filter: "blur(60px)" }} />

      {/* top bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-6 py-4 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0">
            <img src="/logo.jpeg" alt="Glamour" className="w-full h-full object-cover" />
          </div>
          <span className="text-white font-bold text-sm">Glamour</span>
        </div>
        <button onClick={handleLogout}
          className="text-white/40 hover:text-white text-xs font-semibold transition-colors px-3 py-1.5 rounded-lg hover:bg-white/[0.07]">
          Log out
        </button>
      </div>

      {/* glassmorphism card */}
      <div
        className="relative z-10 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-white/[0.12]"
        style={{ background: "rgba(15,23,42,0.75)", backdropFilter: "blur(32px)" }}
      >
        {/* gold top strip */}
        <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />

        <div className="p-8 text-center">
          {/* icon */}
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-6 shadow-2xl"
            style={{ background: "rgba(201,162,39,0.12)", border: `2px solid rgba(201,162,39,0.3)` }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={GOLD} strokeWidth="1.5">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
            </svg>
          </div>

          {/* greeting */}
          {user && (
            <p className="text-white/50 text-sm mb-1">Hello, <span className="text-white font-semibold">{user.fullName.split(" ")[0]}</span></p>
          )}

          <h1 className="text-2xl sm:text-3xl font-black text-white mb-6 leading-tight">
            Complete<br />
            <span style={{ color: GOLD }}>Registration</span>
          </h1>

          <p className="text-white/50 text-sm mb-8 leading-relaxed">
            Your account is registered. Complete your payment and start earning.
          </p>

          {/* status badge */}
          <div className="rounded-2xl p-4 mb-6 border border-white/[0.07]" style={{ background: "rgba(255,255,255,0.03)" }}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/25 mb-2">Account Status</p>
            <div className="flex items-center justify-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 animate-pulse" />
              <span className="font-bold text-yellow-300 text-sm">Payment Required</span>
            </div>
            <p className="text-white/30 text-xs mt-1">Activate your account to unlock the full platform</p>
          </div>

          {/* complete payment */}
          <a
            href="/register?resume=1"
            className="block w-full py-4 rounded-2xl font-black text-sm mb-3 transition-all hover:opacity-90 active:scale-[0.98] shadow-lg"
            style={{ background: `linear-gradient(135deg, ${GOLD}, #b8911f)`, color: "#020617", boxShadow: `0 8px 32px rgba(201,162,39,0.35)` }}
          >
            💳 Complete Payment
          </a>

          {/* chat button */}
          <div className="flex gap-3">
            <button
              onClick={() => window.dispatchEvent(new Event("openChatWidget"))}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl text-xs font-bold transition-all hover:opacity-90 active:scale-[0.98]"
              style={{ background: "rgba(201,162,39,0.12)", border: "1px solid rgba(201,162,39,0.25)", color: GOLD }}
            >
              <MessageCircle size={16} />
              Chat with Support
            </button>
          </div>
        </div>
      </div>

      <p className="relative z-10 text-white/15 text-xs mt-8">© 2025 Glamour Platform</p>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;900&display=swap');
        * { font-family: 'Poppins', sans-serif; }
      `}</style>
    </div>
  );
}
