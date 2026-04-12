import { useEffect, useState } from "react";
import { useLocation } from "wouter";

const GOLD = "#C9A227";
const WA_VIP = "https://chat.whatsapp.com/EMkDJlMyBuVAvOgnU37AGN";

interface GlamourUser {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  currency: string;
  amount: number;
  paymentStatus: "Pending" | "Paid";
  verificationStatus: string | null;
  userKey: string | null;
  createdAt: string;
}

function Avatar({ name }: { name: string }) {
  return (
    <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black flex-shrink-0"
      style={{ background: `linear-gradient(135deg, rgba(201,162,39,0.2), rgba(201,162,39,0.05))`, border: `1px solid rgba(201,162,39,0.3)`, color: GOLD }}>
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

export default function Dashboard() {
  const [, navigate] = useLocation();
  const [user, setUser] = useState<GlamourUser | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem("glamour_user");
    if (!raw) { navigate("/login"); return; }
    const u = JSON.parse(raw) as GlamourUser;
    if (u.paymentStatus !== "Paid") {
      if (u.verificationStatus === "receipt_submitted") navigate("/payment-pending");
      else navigate("/coming-soon");
      return;
    }
    setUser(u);
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem("glamour_user");
    navigate("/login");
  };

  const copyKey = () => {
    if (!user?.userKey) return;
    navigator.clipboard.writeText(user.userKey).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (!user) return null;

  const firstName = user.fullName.split(" ")[0];
  const joined = new Date(user.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  const features = [
    { icon: "💰", label: "6 Income Streams",    desc: "Active earning channels"         },
    { icon: "💼", label: "GlamWorks Jobs",       desc: "Remote job matching platform"    },
    { icon: "📚", label: "SkillUp Mentorship",   desc: "Expert-led learning programs"    },
    { icon: "♾️", label: "Lifetime Access",      desc: "No renewals or hidden fees"      },
    { icon: "🌍", label: "Pan-African Network",  desc: "Community across Africa"         },
    { icon: "🏆", label: "VIP Group Access",     desc: "Exclusive member community"      },
  ];

  return (
    <div className="min-h-screen text-white" style={{ background: "#020617", fontFamily: "Poppins, sans-serif" }}>

      {/* ── Sidebar / Header ── */}
      <header className="sticky top-0 z-50 border-b border-white/[0.06]"
        style={{ background: "rgba(2,6,23,0.95)", backdropFilter: "blur(20px)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm"
              style={{ background: `linear-gradient(135deg, ${GOLD}, #b8911f)`, color: "#020617" }}>G</div>
            <div>
              <p className="font-black text-sm text-white leading-none">Glamour</p>
              <p className="text-[10px] text-white/30">Member Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full"
              style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)" }}>
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-400 text-xs font-bold">Active Member</span>
            </div>
            <button onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white/40 hover:text-white hover:bg-white/[0.06] transition-all">
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* ── Welcome Banner ── */}
        <div
          className="rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-white/[0.06]"
          style={{ background: "linear-gradient(135deg, rgba(15,23,42,0.9), rgba(11,18,32,0.9))" }}
        >
          {/* gold glow */}
          <div className="absolute top-0 right-0 w-64 h-64 pointer-events-none"
            style={{ background: `radial-gradient(circle at top right, rgba(201,162,39,0.12), transparent 70%)` }} />
          <div className="relative flex items-start gap-4">
            <Avatar name={user.fullName} />
            <div className="flex-1 min-w-0">
              <p className="text-white/40 text-sm">Welcome back,</p>
              <h1 className="text-2xl sm:text-3xl font-black text-white truncate">{firstName} 👋</h1>
              <p className="text-white/40 text-xs mt-1">Member since {joined}</p>
            </div>
          </div>

          {/* User Key */}
          {user.userKey && (
            <div className="mt-6 rounded-2xl p-4 flex items-center justify-between gap-4"
              style={{ background: "rgba(201,162,39,0.07)", border: "1px solid rgba(201,162,39,0.2)" }}>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-1">Your User Key</p>
                <p className="font-black text-base tracking-widest truncate" style={{ color: GOLD }}>{user.userKey}</p>
              </div>
              <button onClick={copyKey}
                className="flex-shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95"
                style={{
                  background: copied ? "rgba(34,197,94,0.15)" : "rgba(201,162,39,0.15)",
                  border: `1px solid ${copied ? "rgba(34,197,94,0.3)" : "rgba(201,162,39,0.3)"}`,
                  color: copied ? "#86efac" : GOLD,
                }}>
                {copied ? "✓ Copied!" : "Copy"}
              </button>
            </div>
          )}
        </div>

        {/* ── Stats Row ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: "Account Status", value: "Active",     sub: "Fully activated",       color: "#22c55e", bg: "rgba(34,197,94,0.08)"  },
            { label: "Payment Status", value: "Paid",       sub: "One-time fee cleared",  color: GOLD,      bg: "rgba(201,162,39,0.08)" },
            { label: "Member Country", value: user.country, sub: user.currency,           color: "#60a5fa", bg: "rgba(96,165,250,0.08)" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl p-4 border border-white/[0.06]"
              style={{ background: s.bg }}>
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2">{s.label}</p>
              <p className="text-lg font-black truncate" style={{ color: s.color }}>{s.value}</p>
              <p className="text-[11px] text-white/30 mt-0.5">{s.sub}</p>
            </div>
          ))}
        </div>

        {/* ── Account Details ── */}
        <div className="rounded-3xl border border-white/[0.06] overflow-hidden" style={{ background: "rgba(15,23,42,0.6)" }}>
          <div className="px-6 py-4 border-b border-white/[0.06]" style={{ background: "rgba(255,255,255,0.02)" }}>
            <h2 className="font-black text-sm text-white">Account Details</h2>
          </div>
          <div className="divide-y divide-white/[0.04]">
            {[
              { label: "Full Name",  value: user.fullName  },
              { label: "Email",      value: user.email     },
              { label: "Phone",      value: user.phone     },
              { label: "Country",    value: user.country   },
              { label: "Package",    value: "Standard — Lifetime Access" },
            ].map((r) => (
              <div key={r.label} className="flex items-center justify-between px-6 py-3.5">
                <span className="text-xs text-white/30 w-28 flex-shrink-0">{r.label}</span>
                <span className="text-sm text-white/80 font-medium text-right break-all">{r.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Features / Benefits ── */}
        <div>
          <h2 className="font-black text-sm text-white mb-4">Your Benefits</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {features.map((f) => (
              <div key={f.label} className="rounded-2xl p-4 border border-white/[0.06] hover:border-white/[0.12] transition-colors"
                style={{ background: "rgba(255,255,255,0.025)" }}>
                <div className="text-2xl mb-2">{f.icon}</div>
                <p className="text-sm font-bold text-white">{f.label}</p>
                <p className="text-[11px] text-white/35 mt-0.5">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── VIP CTA ── */}
        <div
          className="rounded-3xl p-6 text-center border relative overflow-hidden"
          style={{ background: "rgba(201,162,39,0.05)", borderColor: "rgba(201,162,39,0.2)" }}
        >
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: `radial-gradient(ellipse at center, rgba(201,162,39,0.06), transparent 70%)` }} />
          <div className="relative">
            <p className="text-3xl mb-3">💬</p>
            <h3 className="font-black text-white text-lg mb-1">Join the VIP Community</h3>
            <p className="text-white/40 text-sm mb-5">Connect with fellow members, get updates, and access exclusive resources.</p>
            <a
              href={WA_VIP}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl font-black text-sm transition-all hover:opacity-90 active:scale-[0.98] shadow-lg"
              style={{ background: `linear-gradient(135deg, ${GOLD}, #b8911f)`, color: "#020617", boxShadow: `0 8px 32px rgba(201,162,39,0.3)` }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Join VIP Group
            </a>
          </div>
        </div>

        <p className="text-center text-white/15 text-xs pb-4">© 2025 Glamour Platform · All rights reserved</p>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;900&display=swap');
        * { font-family: 'Poppins', sans-serif; }
      `}</style>
    </div>
  );
}
