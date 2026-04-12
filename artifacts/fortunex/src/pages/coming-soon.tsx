import { useEffect, useState } from "react";
import { useLocation } from "wouter";

const GOLD = "#C9A227";
const WA_VIP   = "https://chat.whatsapp.com/EMkDJlMyBuVAvOgnU37AGN";
const WA_MSG   = "https://wa.me/2348134513137";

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
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-black"
            style={{ background: GOLD, color: "#020617" }}>G</div>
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

          <h1 className="text-2xl sm:text-3xl font-black text-white mb-2 leading-tight">
            Glamour Platform<br />
            <span style={{ color: GOLD }}>Coming Soon</span>
          </h1>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
            style={{ background: "rgba(201,162,39,0.1)", border: "1px solid rgba(201,162,39,0.25)" }}>
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: GOLD }} />
            <span className="text-xs font-bold tracking-widest uppercase" style={{ color: GOLD }}>
              Official Launch Date: May
            </span>
          </div>

          <p className="text-white/50 text-sm mb-8 leading-relaxed">
            Your account is registered. Complete your payment to secure your spot and get instant access on launch day.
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
            href="/register"
            className="block w-full py-4 rounded-2xl font-black text-sm mb-3 transition-all hover:opacity-90 active:scale-[0.98] shadow-lg"
            style={{ background: `linear-gradient(135deg, ${GOLD}, #b8911f)`, color: "#020617", boxShadow: `0 8px 32px rgba(201,162,39,0.35)` }}
          >
            💳 Complete Payment
          </a>

          {/* whatsapp buttons */}
          <div className="flex gap-3">
            <a
              href={WA_VIP}
              target="_blank"
              rel="noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl text-xs font-bold transition-all hover:opacity-90 active:scale-[0.98]"
              style={{ background: "rgba(37,211,102,0.12)", border: "1px solid rgba(37,211,102,0.25)", color: "#4ade80" }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Join VIP Group
            </a>
            <a
              href={WA_MSG}
              target="_blank"
              rel="noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl text-xs font-bold transition-all hover:opacity-90 active:scale-[0.98]"
              style={{ background: "rgba(37,211,102,0.12)", border: "1px solid rgba(37,211,102,0.25)", color: "#4ade80" }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Message Us
            </a>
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
