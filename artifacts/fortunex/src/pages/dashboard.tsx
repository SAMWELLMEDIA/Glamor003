import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import {
  TrendingUp, Briefcase, BookOpen, Star, Globe, Award,
  Copy, Check, LogOut, Clock, MessageCircle, User,
  ExternalLink, Lock, Mail, DollarSign, Video,
  ChevronRight, PlayCircle, Wallet, Users, Zap, Ticket, KeyRound,
  ShoppingCart, History, Bell, Trophy, ThumbsUp, Youtube,
  CreditCard, Newspaper,
} from "lucide-react";

const GOLD      = "#9333EA";
const BG        = "#08000F";
const VIP_GROUP_URL = "https://chat.whatsapp.com/KQDKzanQufA1MEaJYHjNdb?s=cl&p=i&mlu=0&amv=2";

interface VeloraUser {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  currency: string;
  amount: number;
  package: string;
  paymentStatus: "Pending" | "Paid";
  verificationStatus: string | null;
  userKey: string | null;
  createdAt: string;
}

function Avatar({ name }: { name: string }) {
  return (
    <div
      className="w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg flex-shrink-0"
      style={{
        background: `linear-gradient(135deg, rgba(147,51,234,0.18), rgba(147,51,234,0.05))`,
        border: `1px solid rgba(147,51,234,0.3)`,
        color: GOLD,
      }}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

const tutorials = [
  {
    Icon: ExternalLink,
    step: "01",
    title: "Log Into the Official Site",
    desc: "When the platform launches, you'll get a notification. Visit the official website and sign in with your email and the password shown in your Access Card below.",
  },
  {
    Icon: User,
    step: "02",
    title: "Complete Your Profile",
    desc: "Fill in your bio, upload a profile photo, and set your earning preferences. A complete profile unlocks higher-paying tasks and better job matches.",
  },
  {
    Icon: Globe,
    step: "03",
    title: "Navigate Your Dashboard",
    desc: "Your dashboard shows all 9 income streams. Each has its own section — explore every activity to see available tasks, your earnings, and your progress.",
  },
  {
    Icon: Briefcase,
    step: "04",
    title: "How Tasks Are Assigned",
    desc: "Velora uses a smart matching system to pair you with jobs that fit your skills, location, and availability. Check daily for new assignments.",
  },
  {
    Icon: ChevronRight,
    step: "05",
    title: "Submit Your Work",
    desc: "Each task has a clear brief and deadline. Complete the work, upload your submission inside the app, and wait for approval — usually within 24 hours.",
  },
  {
    Icon: Wallet,
    step: "06",
    title: "Request a Withdrawal",
    desc: "Once you reach the minimum payout threshold, go to Wallet › Withdraw and select your preferred payment method. Funds arrive within 1–3 business days.",
  },
  {
    Icon: Users,
    step: "07",
    title: "Refer Friends & Earn",
    desc: "Find your unique referral link on your dashboard. Share it with friends — you earn a bonus each time someone you referred activates their account.",
  },
  {
    Icon: MessageCircle,
    step: "08",
    title: "Join the VIP Group",
    desc: "The VIP group is where members get early task alerts, insider tips, strategy sessions, and direct support from the Velora team. Don't miss out.",
  },
];

const streams = [
  {
    Icon: Video,
    name: "AI Video Creation",
    sub: "Digital Skill",
    desc: "Learn to create faceless AI videos in as little as 10 minutes. Earn daily from Velora for each video, with no camera or experience required.",
    range: "Daily earnings",
    color: "#60a5fa",
    bg: "rgba(96,165,250,0.07)",
    border: "rgba(96,165,250,0.18)",
  },
  {
    Icon: Star,
    name: "Registration Cashback",
    sub: "Instant Bonus",
    desc: "Platinum members receive ₦8,000 and Gold members receive ₦12,000 cashback instantly upon successful registration activation.",
    range: "₦8,000 – ₦12,000",
    color: GOLD,
    bg: "rgba(147,51,234,0.07)",
    border: "rgba(147,51,234,0.18)",
  },
  {
    Icon: MessageCircle,
    name: "Rate & Comment",
    sub: "Daily Activity",
    desc: "Earn daily by rating and commenting on AI videos uploaded on the Velora platform. Simple, fast, and accessible from any device.",
    range: "Daily earnings",
    color: "#f472b6",
    bg: "rgba(244,114,182,0.07)",
    border: "rgba(244,114,182,0.18)",
  },
  {
    Icon: Trophy,
    name: "Football Predictions",
    sub: "Weekly Rewards",
    desc: "Football lovers earn weekly by answering football-related questions and participating in exciting football activities on the platform.",
    range: "Weekly earnings",
    color: "#4ade80",
    bg: "rgba(74,222,128,0.07)",
    border: "rgba(74,222,128,0.18)",
  },
  {
    Icon: ThumbsUp,
    name: "Earn by Voting",
    sub: "Fan Competitions",
    desc: "Vote for your favourite football fan teams during platform competitions and earn rewards every time your team performs well.",
    range: "Per competition",
    color: "#a78bfa",
    bg: "rgba(167,139,250,0.07)",
    border: "rgba(167,139,250,0.18)",
  },
  {
    Icon: Youtube,
    name: "AI Video + YouTube",
    sub: "Double Income",
    desc: "Upload your AI videos to YouTube and share with Velora. Earn daily from Velora and monthly from YouTube monetization — two streams from one video.",
    range: "Daily + monthly",
    color: "#f87171",
    bg: "rgba(248,113,113,0.07)",
    border: "rgba(248,113,113,0.18)",
  },
  {
    Icon: Newspaper,
    name: "Read News & Earn",
    sub: "News Rewards",
    desc: "Earn rewards simply by reading and engaging with news content on the Velora platform. Stay informed and get paid for it every day.",
    range: "Daily earnings",
    color: "#fbbf24",
    bg: "rgba(251,191,36,0.07)",
    border: "rgba(251,191,36,0.18)",
  },
  {
    Icon: Users,
    name: "Referral Earnings",
    sub: "Refer & Earn",
    desc: "Introduce others to Velora and earn daily for every successful referral. The more people you bring in, the more you earn — every single day.",
    range: "Daily earnings",
    color: "#34d399",
    bg: "rgba(52,211,153,0.07)",
    border: "rgba(52,211,153,0.18)",
  },
  {
    Icon: Globe,
    name: "Earn in Dollars",
    sub: "Global Platform",
    desc: "Velora is open to anyone from anywhere in the world. Earn in US dollars across all income streams and withdraw in your preferred local currency.",
    range: "USD earnings",
    color: "#fb923c",
    bg: "rgba(251,146,60,0.07)",
    border: "rgba(251,146,60,0.18)",
  },
];

export default function Dashboard() {
  const [, navigate] = useLocation();
  const [user, setUser] = useState<VeloraUser | null>(null);
  const [tab, setTab] = useState<"overview" | "tutorials" | "earn" | "purchase">("overview");
  const [officialSiteUrl,       setOfficialSiteUrl]       = useState<string | null>(null);
  const [officialLoginEmail,    setOfficialLoginEmail]    = useState<string | null>(null);
  const [officialLoginPassword, setOfficialLoginPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const [keyNotifCount, setKeyNotifCount] = useState(0);
  const [keyNotifPulse, setKeyNotifPulse] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem("velora_user");
    if (!raw) { navigate("/login"); return; }
    const u = JSON.parse(raw) as VeloraUser;
    if (u.paymentStatus !== "Paid") {
      if (u.verificationStatus === "receipt_submitted") navigate("/payment-pending");
      else navigate("/coming-soon");
      return;
    }
    setUser(u);
  }, []);

  useEffect(() => {
    const base = (import.meta as any).env?.BASE_URL ?? "/";
    fetch(`${base}api/settings/public`)
      .then((r) => r.json())
      .then((d) => {
        setOfficialSiteUrl(d.officialSiteUrl ?? null);
        setOfficialLoginEmail(d.officialLoginEmail ?? null);
        setOfficialLoginPassword(d.officialLoginPassword ?? null);
      })
      .catch(() => {});
  }, []);

  /* ── Poll for delivered Glam Keys ── */
  useEffect(() => {
    const phone = user?.phone;
    if (!phone) return;
    const base = (import.meta as any).env?.BASE_URL ?? "/";
    const seenKey = "velokey_seen_ids";
    const seenIds = new Set(JSON.parse(sessionStorage.getItem(seenKey) || "[]"));

    async function check() {
      try {
        const r = await fetch(`${base}api/coupons/orders?whatsapp=${encodeURIComponent(phone!)}`);
        if (!r.ok) return;
        const data = await r.json();
        const orders = (data.orders || []) as { id: string; status: string; couponCode: string | null }[];
        const delivered = orders.filter((o: any) => o.status === "delivered" && o.couponCode);
        const unseen = delivered.filter((o: any) => !seenIds.has(o.id));
        if (unseen.length > 0) {
          setKeyNotifCount(unseen.length);
          setKeyNotifPulse(true);
          setTimeout(() => setKeyNotifPulse(false), 2000);
        } else {
          setKeyNotifCount(0);
        }
      } catch {}
    }
    check();
    const iv = setInterval(check, 15000);
    return () => clearInterval(iv);
  }, [user?.phone]);

  const handleBellClick = () => {
    const base = (import.meta as any).env?.BASE_URL ?? "/";
    navigate(`${base}my-keys`);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("velora_user");
    navigate("/login");
  };

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  if (!user) return null;

  const firstName = user.fullName.split(" ")[0];
  const joined = new Date(user.createdAt).toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric",
  });

  const officialPassword  = user.userKey ? user.userKey.replace(/^FX-/, "fx-") : null;
  const displayEmail    = officialLoginEmail    || user.email;
  const displayPassword = officialLoginPassword || officialPassword;

  const tabs = [
    { id: "overview"  as const, label: "Overview"        },
    { id: "tutorials" as const, label: "Tutorials"       },
    { id: "earn"      as const, label: "How to Earn"     },
    { id: "purchase"  as const, label: "Purchase Glam Key" },
  ];

  return (
    <div className="min-h-screen text-white" style={{ background: BG, fontFamily: "Poppins, sans-serif" }}>

      {/* ── Header ── */}
      <header
        className="sticky top-0 z-50 border-b"
        style={{ background: "rgba(8,0,15,0.96)", backdropFilter: "blur(20px)", borderColor: "rgba(147,51,234,0.1)" }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl overflow-hidden flex-shrink-0">
              <img src="/velora-logo.jpeg" alt="Velora" className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="font-black text-sm text-white leading-none">Velora</p>
              <p className="text-[10px]" style={{ color: "rgba(147,51,234,0.5)" }}>Member Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* ── Glam Key notification bell ── */}
            <button
              onClick={handleBellClick}
              className="relative flex items-center justify-center w-9 h-9 rounded-xl transition-all"
              style={{
                background: keyNotifCount > 0 ? "rgba(147,51,234,0.12)" : "rgba(255,255,255,0.03)",
                border: `1px solid ${keyNotifCount > 0 ? "rgba(147,51,234,0.3)" : "rgba(255,255,255,0.06)"}`,
                animation: keyNotifPulse ? "bell-ring 0.5s ease-in-out 3" : "none",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(147,51,234,0.12)";
                (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(147,51,234,0.3)";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.background = keyNotifCount > 0 ? "rgba(147,51,234,0.12)" : "rgba(255,255,255,0.03)";
                (e.currentTarget as HTMLButtonElement).style.borderColor = keyNotifCount > 0 ? "rgba(147,51,234,0.3)" : "rgba(255,255,255,0.06)";
              }}
            >
              <Bell size={16} style={{ color: keyNotifCount > 0 ? GOLD : "rgba(255,255,255,0.4)" }} />
              {keyNotifCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-[9px] font-black"
                  style={{ background: "#ef4444", color: "white", border: "1px solid rgba(0,0,0,0.3)" }}>
                  {keyNotifCount > 9 ? "9+" : keyNotifCount}
                </span>
              )}
            </button>

            <div
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full"
              style={{ background: "rgba(147,51,234,0.08)", border: "1px solid rgba(147,51,234,0.2)" }}
            >
              <Clock size={11} style={{ color: GOLD }} />
              <span className="text-xs font-semibold" style={{ color: GOLD }}>Pre-Launch</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={{ color: "rgba(255,255,255,0.4)" }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.8)";
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.05)";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.4)";
                (e.currentTarget as HTMLButtonElement).style.background = "transparent";
              }}
            >
              <LogOut size={13} />
              <span>Sign out</span>
            </button>
          </div>
        </div>

        {/* ── Tab bar ── */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex border-t" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className="px-4 py-3 text-xs font-bold transition-all relative"
                style={{
                  color: tab === t.id ? GOLD : "rgba(255,255,255,0.35)",
                  borderBottom: tab === t.id ? `2px solid ${GOLD}` : "2px solid transparent",
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-5">

        {/* ════════════════════════════════ OVERVIEW TAB ════════════════════════════════ */}
        {tab === "overview" && (
          <>
            {/* ── Site Access Card (shown when officialSiteUrl is set) ── */}
            {officialSiteUrl && officialPassword && (
              <div
                className="rounded-3xl p-6 relative overflow-hidden"
                style={{
                  background: "linear-gradient(135deg, rgba(20,40,10,0.95), rgba(10,30,5,0.95))",
                  border: "2px solid rgba(74,222,128,0.4)",
                  boxShadow: "0 0 40px rgba(74,222,128,0.08)",
                }}
              >
                <div className="absolute top-0 right-0 w-72 h-72 pointer-events-none" style={{ background: "radial-gradient(circle at top right, rgba(74,222,128,0.08), transparent 70%)" }} />
                <div className="relative">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(74,222,128,0.15)", border: "1px solid rgba(74,222,128,0.3)" }}>
                      <Zap size={18} style={{ color: "#4ade80" }} />
                    </div>
                    <div>
                      <p className="font-black text-base" style={{ color: "#4ade80" }}>🎉 The Official Platform is Live!</p>
                      <p className="text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>Use your credentials below to log in</p>
                    </div>
                  </div>

                  <a
                    href={officialSiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl font-black text-sm mb-5 transition-all hover:opacity-90 active:scale-[0.98]"
                    style={{ background: "linear-gradient(135deg, #4ade80, #16a34a)", color: "#0a1f0a", boxShadow: "0 8px 24px rgba(74,222,128,0.25)" }}
                  >
                    <ExternalLink size={15} />
                    Access Official Velora
                  </a>

                  <div className="space-y-3">
                    {[
                      { label: "Your Login Email", value: displayEmail,    key: "email", Icon: Mail },
                      { label: "Your Password",    value: displayPassword, key: "pass",  Icon: Lock },
                    ].map(({ label, value, key, Icon }) => (
                      <div
                        key={key}
                        className="flex items-center justify-between gap-3 rounded-2xl p-4"
                        style={{ background: "rgba(74,222,128,0.06)", border: "1px solid rgba(74,222,128,0.2)" }}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon size={14} style={{ color: "#4ade80", flexShrink: 0 }} />
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-widest mb-0.5" style={{ color: "rgba(255,255,255,0.3)" }}>{label}</p>
                            <p className="text-sm font-black truncate" style={{ color: "#4ade80", fontFamily: "Courier New, monospace", letterSpacing: 1 }}>{value}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => value && copyText(value, key)}
                          className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95"
                          style={{
                            background: copied === key ? "rgba(34,197,94,0.15)" : "rgba(74,222,128,0.1)",
                            border: `1px solid ${copied === key ? "rgba(34,197,94,0.4)" : "rgba(74,222,128,0.25)"}`,
                            color: copied === key ? "#86efac" : "#4ade80",
                          }}
                        >
                          {copied === key ? <Check size={11} /> : <Copy size={11} />}
                          {copied === key ? "Copied" : "Copy"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Buy Glam Keys CTA (always visible on Overview) ── */}
            <div
              className="rounded-3xl p-5 relative overflow-hidden cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99]"
              style={{ background: "linear-gradient(135deg, rgba(12,2,25,0.95), rgba(30,16,0,0.95))", border: "1px solid rgba(147,51,234,0.3)", boxShadow: "0 8px 32px rgba(147,51,234,0.06)" }}
              onClick={() => setTab("purchase")}
            >
              <div className="absolute top-0 right-0 w-48 h-48 pointer-events-none" style={{ background: "radial-gradient(circle at top right, rgba(147,51,234,0.12), transparent 70%)" }} />
              <div className="relative flex items-center gap-4">
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(147,51,234,0.12)", border: "1px solid rgba(147,51,234,0.3)" }}>
                  <KeyRound size={20} style={{ color: GOLD }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-black text-sm text-white">Buy Glam Keys</p>
                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full" style={{ background: "rgba(147,51,234,0.15)", color: GOLD, border: "1px solid rgba(147,51,234,0.3)" }}>NEW</span>
                  </div>
                  <p className="text-xs" style={{ color: "rgba(255,255,255,0.45)" }}>
                    Purchase Glam Keys to share with referrals. <strong style={{ color: GOLD }}>₦14,000</strong> per key via Opay.
                  </p>
                </div>
                <ChevronRight size={16} style={{ color: GOLD, flexShrink: 0 }} />
              </div>
            </div>

            {/* ── Welcome Banner ── */}
            <div
              className="rounded-3xl p-6 sm:p-8 relative overflow-hidden"
              style={{
                background: "linear-gradient(135deg, rgba(18,5,35,0.9), rgba(12,4,28,0.9))",
                border: "1px solid rgba(147,51,234,0.12)",
              }}
            >
              <div className="absolute top-0 right-0 w-72 h-72 pointer-events-none" style={{ background: `radial-gradient(circle at top right, rgba(147,51,234,0.1), transparent 70%)` }} />
              <div className="relative flex items-start gap-4">
                <Avatar name={user.fullName} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Welcome back,</p>
                  <h1 className="text-2xl sm:text-3xl font-black text-white truncate">{firstName}</h1>
                  <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.35)" }}>Member since {joined}</p>
                </div>
              </div>

              {user.userKey && (
                <div
                  className="mt-6 rounded-2xl p-4 flex items-center justify-between gap-4"
                  style={{ background: "rgba(147,51,234,0.07)", border: "1px solid rgba(147,51,234,0.2)" }}
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: "rgba(255,255,255,0.3)" }}>
                      Your Member Key
                    </p>
                    <p className="font-black text-base tracking-widest truncate" style={{ color: GOLD }}>{user.userKey}</p>
                  </div>
                  <button
                    onClick={() => copyText(user.userKey!, "key")}
                    className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95"
                    style={{
                      background: copied === "key" ? "rgba(34,197,94,0.12)" : "rgba(147,51,234,0.12)",
                      border: `1px solid ${copied === "key" ? "rgba(34,197,94,0.3)" : "rgba(147,51,234,0.25)"}`,
                      color: copied === "key" ? "#86efac" : GOLD,
                    }}
                  >
                    {copied === "key" ? <Check size={13} /> : <Copy size={13} />}
                    {copied === "key" ? "Copied" : "Copy"}
                  </button>
                </div>
              )}
            </div>

            {/* ── Stats Row ── */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: "Account Status", value: "Active",     sub: "Fully confirmed",      color: "#22c55e", bg: "rgba(34,197,94,0.07)"   },
                { label: "Payment Status", value: "Completed",  sub: "One-time fee cleared", color: GOLD,      bg: "rgba(147,51,234,0.07)"  },
                { label: "Country",        value: user.country, sub: user.currency,           color: "#a78bfa", bg: "rgba(167,139,250,0.07)" },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl p-4" style={{ background: s.bg, border: "1px solid rgba(255,255,255,0.05)" }}>
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: "rgba(255,255,255,0.3)" }}>{s.label}</p>
                  <p className="text-base font-black truncate" style={{ color: s.color }}>{s.value}</p>
                  <p className="text-[11px] mt-0.5" style={{ color: "rgba(255,255,255,0.3)" }}>{s.sub}</p>
                </div>
              ))}
            </div>

            {/* ── Welcome Bonus (Locked) ── */}
            <div
              className="rounded-2xl p-4 flex items-center gap-4"
              style={{ background: "rgba(147,51,234,0.05)", border: "1px solid rgba(147,51,234,0.15)" }}
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(147,51,234,0.1)" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={GOLD} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-widest mb-0.5" style={{ color: "rgba(255,255,255,0.3)" }}>Welcome Bonus</p>
                <p className="text-lg font-black truncate" style={{ color: GOLD }}>{(user.package === "Glam Prime" || user.package === "Velora Gold") ? "₦12,000 NGN" : "₦8,000 NGN"}</p>
                <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.35)" }}>Locked — available after platform launch</p>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full flex-shrink-0" style={{ background: "rgba(147,51,234,0.12)", color: GOLD, border: "1px solid rgba(147,51,234,0.2)" }}>
                LOCKED
              </span>
            </div>

            {/* ── Account Details ── */}
            <div
              className="rounded-3xl overflow-hidden"
              style={{ background: "rgba(12,4,28,0.6)", border: "1px solid rgba(147,51,234,0.08)" }}
            >
              <div className="px-6 py-4 border-b flex items-center gap-2" style={{ borderColor: "rgba(147,51,234,0.08)", background: "rgba(147,51,234,0.03)" }}>
                <User size={14} style={{ color: GOLD }} />
                <h2 className="font-black text-sm text-white">Account Details</h2>
              </div>
              <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                {[
                  { label: "Full Name", value: user.fullName },
                  { label: "Email",     value: user.email    },
                  { label: "Phone",     value: user.phone    },
                  { label: "Country",   value: user.country  },
                  { label: "Package",   value: `${user.package ?? "Standard"} — Lifetime Access` },
                ].map((r) => (
                  <div key={r.label} className="flex items-center justify-between px-6 py-3.5" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                    <span className="text-xs w-28 flex-shrink-0" style={{ color: "rgba(255,255,255,0.3)" }}>{r.label}</span>
                    <span className="text-sm font-medium text-right break-all" style={{ color: "rgba(255,255,255,0.8)" }}>{r.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── What You Unlock at Launch ── */}
            <div>
              <h2 className="font-black text-sm text-white mb-4">What You Unlock at Launch</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { Icon: TrendingUp, label: "9 Income Streams",   desc: "Active earning channels"       },
                  { Icon: Video,      label: "AI Video Earning",    desc: "Create & earn from AI videos"  },
                  { Icon: BookOpen,   label: "SkillUp Mentorship",  desc: "Expert-led learning programs"  },
                  { Icon: Star,       label: "Lifetime Access",     desc: "No renewals or hidden fees"    },
                  { Icon: Globe,      label: "Pan-African Network", desc: "Community across Africa"       },
                  { Icon: Award,      label: "VIP Group Access",    desc: "Exclusive member community"    },
                ].map(({ Icon, label, desc }) => (
                  <div
                    key={label}
                    className="rounded-2xl p-4 transition-colors"
                    style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(147,51,234,0.08)" }}
                    onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(147,51,234,0.2)"}
                    onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(147,51,234,0.08)"}
                  >
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-3" style={{ background: "rgba(147,51,234,0.1)" }}>
                      <Icon size={15} style={{ color: GOLD }} />
                    </div>
                    <p className="text-sm font-bold text-white">{label}</p>
                    <p className="text-[11px] mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>{desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* ── VIP CTA ── */}
            <div
              className="rounded-3xl p-6 sm:p-8 text-center relative overflow-hidden"
              style={{ background: "rgba(12,4,28,0.8)", border: "1px solid rgba(147,51,234,0.2)" }}
            >
              <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(ellipse at center, rgba(147,51,234,0.08), transparent 70%)` }} />
              <div className="relative">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{ background: "rgba(147,51,234,0.1)", border: "1px solid rgba(147,51,234,0.25)" }}
                >
                  <MessageCircle size={26} style={{ color: GOLD }} />
                </div>
                <h3 className="font-black text-white text-xl mb-2">Join the VIP Community</h3>
                <p className="text-sm mb-7 max-w-md mx-auto" style={{ color: "rgba(255,255,255,0.45)" }}>
                  Get early task alerts, exclusive tutorials, member-only strategies, and direct support from the Velora team — before launch.
                </p>
                <a
                  href={VIP_GROUP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl font-black text-base transition-all hover:opacity-90 active:scale-[0.97]"
                  style={{
                    background: `linear-gradient(135deg, ${GOLD}, #b8911f)`,
                    color: BG,
                    boxShadow: `0 0 0 0 rgba(147,51,234,0.6)`,
                    animation: "vip-pulse 2s ease-in-out infinite",
                  }}
                >
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  Join VIP Group
                </a>
              </div>
            </div>
          </>
        )}

        {/* ════════════════════════════════ TUTORIALS TAB ════════════════════════════════ */}
        {tab === "tutorials" && (
          <div className="space-y-5">
            <div>
              <h2 className="font-black text-xl text-white mb-1">Platform Tutorials</h2>
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
                Step-by-step guides to help you hit the ground running when the official platform launches.
              </p>
            </div>

            {/* VIP Group CTA banner in tutorials */}
            <a
              href={VIP_GROUP_URL}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-4 p-5 rounded-2xl transition-all hover:opacity-90 active:scale-[0.99] block"
              style={{
                background: `linear-gradient(135deg, rgba(147,51,234,0.15), rgba(147,51,234,0.05))`,
                border: `1px solid rgba(147,51,234,0.3)`,
              }}
            >
              <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `linear-gradient(135deg, ${GOLD}, #b8911f)` }}>
                <PlayCircle size={22} color={BG} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-black text-sm text-white">Get Video Tutorials in VIP Group</p>
                <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>Video walkthroughs, live Q&amp;A sessions, and insider strategies — exclusive to VIP members</p>
              </div>
              <ChevronRight size={16} style={{ color: GOLD, flexShrink: 0 }} />
            </a>

            {/* Buy Glam Keys CTA in tutorials */}
            <div
              className="rounded-3xl p-5 relative overflow-hidden cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99]"
              style={{ background: "linear-gradient(135deg, rgba(12,2,25,0.95), rgba(30,16,0,0.95))", border: "1px solid rgba(147,51,234,0.3)", boxShadow: "0 8px 32px rgba(147,51,234,0.06)" }}
              onClick={() => window.location.href = `${(import.meta as any).env?.BASE_URL ?? "/"}coupons`}
            >
              <div className="absolute top-0 right-0 w-48 h-48 pointer-events-none" style={{ background: "radial-gradient(circle at top right, rgba(147,51,234,0.12), transparent 70%)" }} />
              <div className="relative flex items-center gap-4">
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(147,51,234,0.12)", border: "1px solid rgba(147,51,234,0.3)" }}>
                  <KeyRound size={20} style={{ color: GOLD }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-black text-sm text-white">Buy Glam Keys</p>
                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full" style={{ background: "rgba(147,51,234,0.15)", color: GOLD, border: "1px solid rgba(147,51,234,0.3)" }}>NEW</span>
                  </div>
                  <p className="text-xs" style={{ color: "rgba(255,255,255,0.45)" }}>Get Glam Keys to share with your referrals during registration. 1 key = ₦14,000 via Opay.</p>
                </div>
                <ChevronRight size={16} style={{ color: GOLD, flexShrink: 0 }} />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {tutorials.map(({ Icon, step, title, desc }) => (
                <div
                  key={step}
                  className="rounded-2xl p-5 transition-all"
                  style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(147,51,234,0.07)" }}
                  onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(147,51,234,0.2)"}
                  onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(147,51,234,0.07)"}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(147,51,234,0.1)", border: "1px solid rgba(147,51,234,0.2)" }}>
                      <Icon size={17} style={{ color: GOLD }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[9px] font-black tracking-widest" style={{ color: "rgba(147,51,234,0.4)" }}>STEP {step}</span>
                      </div>
                      <p className="font-black text-sm text-white mb-1.5">{title}</p>
                      <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>{desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ════════════════════════════════ PURCHASE GLAM KEY TAB ════════════════════════════════ */}
        {tab === "purchase" && (
          <div className="space-y-6">
            {/* Hero heading */}
            <div>
              <h2 className="font-black text-xl text-white mb-1">Purchase Glam Key</h2>
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
                Buy Glam Keys to share with your referrals during registration. Each key costs <strong style={{ color: GOLD }}>₦14,000</strong>.
              </p>
            </div>

            {/* Price card */}
            <div className="rounded-3xl p-6 relative overflow-hidden"
              style={{ background: "linear-gradient(135deg, rgba(12,2,25,0.95), rgba(30,16,0,0.95))", border: "1px solid rgba(147,51,234,0.3)", boxShadow: "0 8px 32px rgba(147,51,234,0.06)" }}>
              <div className="absolute top-0 right-0 w-48 h-48 pointer-events-none" style={{ background: "radial-gradient(circle at top right, rgba(147,51,234,0.12), transparent 70%)" }} />
              <div className="relative flex items-center gap-5">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(147,51,234,0.12)", border: "1px solid rgba(147,51,234,0.3)" }}>
                  <KeyRound size={26} style={{ color: GOLD }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-lg text-white">Buy Glam Keys</p>
                  <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.45)" }}>
                    1 Key = <strong style={{ color: GOLD }}>₦14,000</strong> · Pay via Opay to <strong style={{ color: GOLD }}>8134513137</strong> (Samuel Dumkwu)
                  </p>
                </div>
                <button
                  onClick={() => window.location.href = `${(import.meta as any).env?.BASE_URL ?? "/"}coupons`}
                  className="px-5 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all hover:scale-105 active:scale-95 flex-shrink-0"
                  style={{ background: `linear-gradient(135deg, ${GOLD}, #b8911f)`, color: BG }}>
                  <ShoppingCart size={13} /> Buy Now
                </button>
              </div>
            </div>

            {/* How it works */}
            <div className="space-y-3">
              {[
                { num: "1", title: "Choose quantity", desc: "Select how many Glam Keys you want to buy. Each one costs ₦14,000." },
                { num: "2", title: "Make payment", desc: "Transfer ₦14,000 per key to Opay 8134513137 (Samuel Dumkwu)." },
                { num: "3", title: "Upload receipt", desc: "Submit your payment screenshot or receipt on the purchase page." },
                { num: "4", title: "Receive your keys", desc: "Admin will verify your payment and send the Glam Keys to your WhatsApp — then you can also find them here!" },
              ].map(({ num, title, desc }) => (
                <div key={num} className="rounded-2xl p-4 flex items-start gap-4"
                  style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(147,51,234,0.07)" }}
                  onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(147,51,234,0.2)"}
                  onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(147,51,234,0.07)"}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "rgba(147,51,234,0.1)", border: "1px solid rgba(147,51,234,0.2)" }}>
                    <span className="text-xs font-black" style={{ color: GOLD }}>{num}</span>
                  </div>
                  <div>
                    <p className="font-black text-sm text-white mb-0.5">{title}</p>
                    <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* My keys link */}
            <button
              onClick={() => window.location.href = `${(import.meta as any).env?.BASE_URL ?? "/"}my-keys`}
              className="w-full py-3 rounded-xl text-sm font-bold transition-all hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-2"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.6)" }}>
              <History size={15} /> View My Glam Key History
            </button>
          </div>
        )}

        {/* ════════════════════════════════ HOW TO EARN TAB ════════════════════════════════ */}
        {tab === "earn" && (
          <div className="space-y-5">
            <div>
              <h2 className="font-black text-xl text-white mb-1">How to Earn on Velora</h2>
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
                You have access to all 9 income streams from day one. Here's exactly how each one works and what you can earn.
              </p>
            </div>

            <div
              className="rounded-2xl px-5 py-4 flex items-center gap-3"
              style={{ background: "rgba(147,51,234,0.07)", border: "1px solid rgba(147,51,234,0.2)" }}
            >
              <DollarSign size={16} style={{ color: GOLD, flexShrink: 0 }} />
              <div>
                <p className="text-sm font-bold" style={{ color: GOLD }}>Combined potential: €165 – €890/month</p>
                <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>Estimates based on active members. Your results depend on consistency and engagement across streams.</p>
              </div>
            </div>

            <div className="space-y-3">
              {streams.map(({ Icon, name, sub, desc, range, color, bg, border }) => (
                <div
                  key={name}
                  className="rounded-2xl p-5"
                  style={{ background: bg, border: `1px solid ${border}` }}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(0,0,0,0.3)" }}>
                      <Icon size={20} style={{ color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-3 mb-1 flex-wrap">
                        <div>
                          <p className="font-black text-sm text-white">{name}</p>
                          <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.4)" }}>{sub}</p>
                        </div>
                        <span
                          className="text-xs font-black px-3 py-1 rounded-full flex-shrink-0"
                          style={{ background: "rgba(0,0,0,0.3)", color, border: `1px solid ${border}` }}
                        >
                          {range}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed mt-2" style={{ color: "rgba(255,255,255,0.5)" }}>{desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom VIP CTA */}
            <a
              href={VIP_GROUP_URL}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-3 w-full py-4 rounded-2xl font-black text-sm transition-all hover:opacity-90 active:scale-[0.98] mt-2"
              style={{
                background: `linear-gradient(135deg, ${GOLD}, #b8911f)`,
                color: BG,
                boxShadow: `0 8px 32px rgba(147,51,234,0.25)`,
                animation: "vip-pulse 2s ease-in-out infinite",
              }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Join VIP Group for Exclusive Earning Tips
            </a>
          </div>
        )}

        <p className="text-center text-xs pb-4" style={{ color: "rgba(255,255,255,0.15)" }}>
          © 2025 Velora · All rights reserved
        </p>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;900&display=swap');
        * { font-family: 'Poppins', sans-serif; }
        @keyframes vip-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(147,51,234,0.5), 0 8px 32px rgba(147,51,234,0.3); }
          50%       { box-shadow: 0 0 0 10px rgba(147,51,234,0), 0 8px 32px rgba(147,51,234,0.3); }
        }
        @keyframes bell-ring {
          0%, 100% { transform: rotate(0); }
          10% { transform: rotate(15deg); }
          20% { transform: rotate(-15deg); }
          30% { transform: rotate(10deg); }
          40% { transform: rotate(-10deg); }
          50% { transform: rotate(5deg); }
          60% { transform: rotate(-5deg); }
          70% { transform: rotate(0); }
        }
      `}</style>
    </div>
  );
}
