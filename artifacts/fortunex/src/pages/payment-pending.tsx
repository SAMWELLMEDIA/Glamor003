import { useEffect, useState } from "react";
import { useLocation } from "wouter";

const GOLD = "#C9A227";
const WA_MSG = "https://wa.me/2348134513137";

interface GlamourUser {
  fullName: string;
  email: string;
  paymentStatus: string;
  verificationStatus: string | null;
  currency: string;
  amount: number;
}

export default function PaymentPending() {
  const [, navigate] = useLocation();
  const [user, setUser] = useState<GlamourUser | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("glamour_user");
    if (!raw) { navigate("/login"); return; }
    const u = JSON.parse(raw) as GlamourUser;
    if (u.paymentStatus === "Paid") { navigate("/dashboard"); return; }
    setUser(u);
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem("glamour_user");
    navigate("/login");
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #020617 0%, #0b1220 60%, #020617 100%)", fontFamily: "Poppins, sans-serif" }}
    >
      {/* glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-full max-w-[500px] h-[300px] rounded-full opacity-10"
          style={{ background: `radial-gradient(ellipse, ${GOLD}, transparent 70%)`, filter: "blur(80px)" }} />
      </div>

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

      <div className="relative z-10 w-full max-w-md">
        {/* card */}
        <div className="rounded-3xl overflow-hidden border border-white/[0.08] shadow-2xl" style={{ background: "rgba(15,23,42,0.9)", backdropFilter: "blur(24px)" }}>
          {/* gold strip */}
          <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />

          <div className="p-8 text-center">
            {/* animated clock */}
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full mb-6 shadow-xl"
              style={{ background: "rgba(201,162,39,0.08)", border: `2px solid rgba(201,162,39,0.2)` }}>
              <svg className="animate-spin" style={{ animationDuration: "8s" }} width="44" height="44" viewBox="0 0 24 24" fill="none" stroke={GOLD} strokeWidth="1.5">
                <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
              </svg>
            </div>

            {user && (
              <p className="text-white/40 text-sm mb-1">
                Hi, <span className="text-white font-semibold">{user.fullName.split(" ")[0]}</span>
              </p>
            )}

            <h1 className="text-2xl font-black text-white mb-2">Payment Under Review</h1>
            <p className="text-white/40 text-sm mb-6 leading-relaxed">
              We've received your receipt and our team is currently verifying your payment. You'll be notified by email once it's confirmed.
            </p>

            {/* status steps */}
            <div className="rounded-2xl p-5 mb-6 border border-white/[0.07] text-left" style={{ background: "rgba(255,255,255,0.02)" }}>
              {[
                { label: "Registration",         done: true,  active: false },
                { label: "Payment Made",          done: true,  active: false },
                { label: "Receipt Submitted",     done: true,  active: false },
                { label: "Admin Verification",    done: false, active: true  },
                { label: "Account Activated",     done: false, active: false },
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-3 py-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-black ${step.done ? "" : step.active ? "animate-pulse" : ""}`}
                    style={{
                      background: step.done ? "#22c55e" : step.active ? `rgba(201,162,39,0.2)` : "rgba(255,255,255,0.06)",
                      border: step.active ? `1px solid ${GOLD}` : "none",
                    }}>
                    {step.done
                      ? <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                      : step.active
                        ? <span style={{ color: GOLD }}>●</span>
                        : <span className="text-white/20">○</span>}
                  </div>
                  <span className="text-sm font-medium"
                    style={{ color: step.done ? "#86efac" : step.active ? GOLD : "rgba(255,255,255,0.25)" }}>
                    {step.label}
                  </span>
                  {step.active && (
                    <span className="ml-auto text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
                      style={{ background: `rgba(201,162,39,0.15)`, color: GOLD }}>
                      In Progress
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* timeline note */}
            <div className="rounded-xl px-4 py-3 mb-6 text-sm"
              style={{ background: "rgba(96,165,250,0.08)", border: "1px solid rgba(96,165,250,0.15)", color: "#93c5fd" }}>
              ⏱ Verification usually takes less than <strong>24 hours</strong>. Check your email inbox.
            </div>

            {/* contact */}
            <a
              href={WA_MSG}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl text-sm font-bold transition-all hover:opacity-90 active:scale-[0.98] mb-3"
              style={{ background: "rgba(37,211,102,0.12)", border: "1px solid rgba(37,211,102,0.25)", color: "#4ade80" }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Message Support on WhatsApp
            </a>

            <button onClick={handleLogout} className="w-full text-xs text-white/25 hover:text-white/50 transition-colors py-2">
              Sign out
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;900&display=swap');
        * { font-family: 'Poppins', sans-serif; }
      `}</style>
    </div>
  );
}
