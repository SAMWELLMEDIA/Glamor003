import { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Link } from "wouter";
import {
  ArrowLeft, Crown, Star, TrendingUp,
  Gift, ShieldCheck, Zap, Flame, ArrowRight,
  Menu, X, Video, Trophy, Newspaper, CreditCard, Globe, CheckCircle,
} from "lucide-react";

const PRP = "#9333EA";
const PRP_L = "#A855F7";
const GOLD_HEX = "#D4A017";

function useCountUp(target: number, duration = 1500) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  useEffect(() => {
    if (!isInView) return;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setCount((1 - Math.pow(1 - p, 3)) * target);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [isInView, target, duration]);
  return { ref, value: count };
}

const sectionReveal = {
  hidden: { opacity: 0, y: 36 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] } },
};
const staggerContainer = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };
const itemReveal = { hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0, transition: { duration: 0.45 } } };

const goldFeatures = [
  { icon: Gift,       label: "Instant Cashback",     value: "₦12,000",  sub: "On registration" },
  { icon: Video,      label: "AI Upload Reward",      value: "₦2,000",   sub: "Per upload" },
  { icon: Trophy,     label: "Football Quiz Reward",  value: "₦5,000",   sub: "Per week" },
  { icon: Globe,      label: "AI Lucky Book",         value: "₦10,000",  sub: "Per earn cycle" },
  { icon: TrendingUp, label: "YouTube Earnings",      value: "₦40,000",  sub: "Monthly potential" },
  { icon: Newspaper,  label: "Snapchat Earnings",     value: "₦6,000",   sub: "Per cycle" },
  { icon: Zap,        label: "Priority Withdrawal",   value: "⚡",        sub: "Fast-track payouts" },
  { icon: Flame,      label: "Lifetime Access",       value: "∞",        sub: "Never pay again" },
];

const platinumFeatures = [
  { icon: Gift,       label: "Instant Cashback",     value: "₦8,000",   sub: "On registration" },
  { icon: Video,      label: "AI Upload Reward",      value: "₦1,500",   sub: "Per upload" },
  { icon: Trophy,     label: "Football Quiz Reward",  value: "₦4,000",   sub: "Per week" },
  { icon: Globe,      label: "AI Lucky Book",         value: "₦5,000",   sub: "Per earn cycle" },
  { icon: TrendingUp, label: "YouTube Earnings",      value: "₦20,000",  sub: "Monthly potential" },
  { icon: Newspaper,  label: "Snapchat Earnings",     value: "₦1,000",   sub: "Per cycle" },
  { icon: CreditCard, label: "Interest-Free Loans",   value: "✅",        sub: "No BVN required" },
  { icon: ShieldCheck,label: "Read News & Earn",      value: "Daily",    sub: "Stay informed & paid" },
  { icon: Zap,        label: "Rate & Comment",        value: "Daily",    sub: "Easy daily income" },
  { icon: Flame,      label: "Lifetime Access",       value: "∞",        sub: "Never pay again" },
];

export default function Packages() {
  const [navSolid, setNavSolid] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    document.title = "Velora Plans & Pricing — Platinum ₦9,000 vs Gold ₦14,500 | Compare & Join";
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", "Compare Velora Platinum (₦9,000, ₦8,000 cashback) vs Velora Gold (₦14,500, ₦12,000 cashback). Lifetime access to all 8 income streams. No monthly fees, no hidden charges.");
    return () => { document.title = "Velora — Learn AI Skills. Earn Daily Online | 8 Income Streams, One Fee"; };
  }, []);
  useEffect(() => {
    const onScroll = () => setNavSolid(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const { ref: statsRef } = useCountUp(50000, 2200);

  return (
    <div className="min-h-screen bg-[#08000F] text-white overflow-x-hidden">

      {/* ── NAV ── */}
      <nav style={{ transition: "background 0.4s ease, border-color 0.4s ease" }}
        className={`fixed top-0 left-0 right-0 z-50 ${navSolid ? "bg-[#08000F]/90 backdrop-blur-xl border-b border-white/[0.07]" : "bg-transparent border-b border-transparent"}`}>
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/velora-logo.jpeg" alt="Velora" className="w-8 h-8 rounded-lg object-cover" />
            <span className="font-bold text-base tracking-tight">Velora</span>
          </Link>
          <div className="hidden lg:flex items-center gap-6">
            <Link href="/" className="text-[13px] text-white/55 hover:text-white font-medium transition-colors">Home</Link>
            <Link href="/register" className="btn-gold px-5 py-2 text-[13px]">Get Started</Link>
          </div>
          <div className="lg:hidden flex items-center gap-3">
            <Link href="/register" className="btn-gold px-4 py-1.5 text-xs">Get Started</Link>
            <button onClick={() => setMobileOpen(!mobileOpen)} className="text-white/70 p-1">{mobileOpen ? <X size={22} /> : <Menu size={22} />}</button>
          </div>
        </div>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
            className="lg:hidden bg-[#08000F]/98 backdrop-blur-xl border-t border-white/[0.06] px-5 py-5 flex flex-col gap-5">
            <Link href="/" className="text-sm font-medium text-white/65 hover:text-white transition-colors">Home</Link>
            <Link href="/register" className="text-sm font-bold text-white">Get Started →</Link>
          </motion.div>
        )}
      </nav>

      {/* ── HERO ── */}
      <section className="relative pt-28 pb-16 px-5 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 70% 60% at 50% 30%, rgba(147,51,234,0.07), transparent)" }} />
        {/* Grid */}
        <div className="absolute inset-0 opacity-[0.022]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-widest mb-6"
              style={{ background: "rgba(147,51,234,0.12)", border: "1px solid rgba(147,51,234,0.3)", color: PRP_L }}>
              Two Plans. One Payment. Lifetime Earnings.
            </span>
            <h1 className="text-4xl md:text-6xl font-black leading-[1.08] mb-5">
              Choose Your Plan,<br />
              <span style={{ color: PRP_L }}>Start Earning Today.</span>
            </h1>
            <p className="text-base md:text-lg text-white/45 max-w-xl mx-auto mb-10 leading-relaxed">
              Every Velora member gets <strong className="text-white">instant cashback on registration</strong> + access to 8 income streams.
              Pay once. Earn every day.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register?package=prime" className="btn-gold px-8 py-3.5 text-[15px] font-bold inline-flex items-center gap-2 justify-center">
                <Crown size={16} /> Velora Gold — ₦14,500
              </Link>
              <Link href="/register" className="px-8 py-3.5 text-[15px] font-bold rounded-xl inline-flex items-center gap-2 justify-center border border-white/15 hover:border-white/30 text-white/75 hover:text-white transition-all"
                style={{ background: "rgba(255,255,255,0.04)" }}>
                <Star size={16} /> Velora Platinum — ₦9,000
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <div ref={statsRef} className="max-w-5xl mx-auto px-5 mb-20">
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { num: "50,000+", label: "Active Members" },
            { num: "8", label: "Income Streams" },
            { num: "Every Day", label: "Withdrawal Day" },
            { num: "₦0", label: "Monthly Fees" },
          ].map((s, i) => (
            <motion.div key={i} variants={itemReveal} className="rounded-2xl p-5 text-center border"
              style={{ background: "rgba(147,51,234,0.04)", borderColor: "rgba(147,51,234,0.12)" }}>
              <p className="text-2xl font-black mb-1" style={{ color: PRP_L }}>{s.num}</p>
              <p className="text-[10px] text-white/35 uppercase tracking-widest font-bold">{s.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* ── VELORA GOLD ── */}
      <section className="py-16 px-5">
        <div className="max-w-6xl mx-auto">
          <motion.div variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} className="mb-10">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest"
                style={{ background: `rgba(212,160,23,0.15)`, border: `1px solid ${GOLD_HEX}50`, color: GOLD_HEX }}>
                <Crown size={10} /> Best Value
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest"
                style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171" }}>
                <Flame size={10} /> Premium Plan
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black mb-3">
              Velora <span style={{ color: GOLD_HEX }}>Gold</span> Plan
            </h2>
            <p className="text-base text-white/45 max-w-xl leading-relaxed">
              The premium plan for maximum earnings. ₦12,000 instant cashback, higher rewards on every stream, and priority withdrawals.
              <strong className="text-white block mt-1">This is where serious earners start.</strong>
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
            {/* Gold image */}
            <motion.div variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }}
              className="relative rounded-3xl overflow-hidden shadow-2xl"
              style={{ border: `1.5px solid ${GOLD_HEX}45`, boxShadow: `0 0 50px rgba(212,160,23,0.12)` }}>
              <img src="/velora-gold.jpeg" alt="Velora Gold Plan" className="w-full h-full object-cover" style={{ minHeight: "420px" }} />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(8,0,15,0.88) 0%, rgba(8,0,15,0.1) 50%, transparent 100%)" }} />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="flex items-end gap-2 mb-1.5">
                  <span className="text-2xl font-bold mb-0.5" style={{ color: GOLD_HEX }}>₦</span>
                  <span className="text-5xl font-black">14,500</span>
                </div>
                <p className="text-xs text-white/40 mb-1">NGN · One-time · No monthly fees · Lifetime</p>
                <p className="text-sm"><strong style={{ color: GOLD_HEX }}>₦12,000 Instant Cashback</strong> on registration</p>
              </div>
            </motion.div>

            {/* Gold features grid */}
            <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {goldFeatures.map((f, i) => {
                const Icon = f.icon;
                return (
                  <motion.div key={i} variants={itemReveal} className="rounded-2xl p-4 border flex items-start gap-3"
                    style={{ background: `rgba(212,160,23,0.03)`, borderColor: `${GOLD_HEX}25` }}>
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `rgba(212,160,23,0.12)`, border: `1px solid ${GOLD_HEX}35` }}>
                      <Icon size={16} style={{ color: GOLD_HEX }} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-0.5">{f.label}</p>
                      <p className="text-lg font-black truncate" style={{ color: GOLD_HEX }}>{f.value}</p>
                      <p className="text-[11px] text-white/35">{f.sub}</p>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          <motion.div variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} className="text-center">
            <Link href="/register?package=prime" className="inline-flex items-center gap-2 px-10 py-4 text-base font-bold rounded-2xl"
              style={{ background: GOLD_HEX, color: "#000" }}>
              <Crown size={18} /> Join Velora Gold — ₦14,500 <ArrowRight size={16} />
            </Link>
            <p className="text-[11px] text-white/25 mt-3 uppercase tracking-widest">₦12,000 cashback · Lifetime access · No monthly fees</p>
          </motion.div>
        </div>
      </section>

      {/* DIVIDER */}
      <div className="max-w-6xl mx-auto px-5 py-4">
        <div className="h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(147,51,234,0.2), transparent)" }} />
      </div>

      {/* ── VELORA PLATINUM ── */}
      <section className="py-16 px-5">
        <div className="max-w-6xl mx-auto">
          <motion.div variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} className="mb-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4"
              style={{ background: "rgba(147,51,234,0.1)", border: "1px solid rgba(147,51,234,0.25)", color: PRP_L }}>
              <Star size={10} /> Starter Plan
            </span>
            <h2 className="text-3xl md:text-5xl font-black mb-3">
              Velora <span style={{ color: PRP_L }}>Platinum</span> Plan
            </h2>
            <p className="text-base text-white/45 max-w-xl leading-relaxed">
              The perfect entry point. All 8 income streams unlocked, ₦8,000 instant cashback on registration,
              and full access to every Velora earning opportunity — for life.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
            {/* Platinum image */}
            <motion.div variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }}
              className="relative rounded-3xl overflow-hidden border shadow-2xl"
              style={{ borderColor: "rgba(147,51,234,0.3)", boxShadow: `0 0 50px rgba(147,51,234,0.1)` }}>
              <img src="/velora-platinum.jpeg" alt="Velora Platinum Plan" className="w-full h-full object-cover" style={{ minHeight: "420px" }} />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(8,0,15,0.88) 0%, rgba(8,0,15,0.1) 50%, transparent 100%)" }} />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="flex items-end gap-2 mb-1.5">
                  <span className="text-2xl font-bold mb-0.5" style={{ color: PRP_L }}>₦</span>
                  <span className="text-5xl font-black">9,000</span>
                </div>
                <p className="text-xs text-white/40 mb-1">NGN · One-time · No monthly fees · Lifetime</p>
                <p className="text-sm"><strong style={{ color: PRP_L }}>₦8,000 Instant Cashback</strong> on registration</p>
              </div>
            </motion.div>

            {/* Platinum features grid */}
            <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {platinumFeatures.map((f, i) => {
                const Icon = f.icon;
                return (
                  <motion.div key={i} variants={itemReveal} className="rounded-2xl p-4 border flex items-start gap-3"
                    style={{ background: "rgba(147,51,234,0.03)", borderColor: "rgba(147,51,234,0.12)" }}>
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: "rgba(147,51,234,0.1)", border: "1px solid rgba(147,51,234,0.2)" }}>
                      <Icon size={16} style={{ color: PRP_L }} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-0.5">{f.label}</p>
                      <p className="text-lg font-black truncate" style={{ color: PRP_L }}>{f.value}</p>
                      <p className="text-[11px] text-white/35">{f.sub}</p>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          <motion.div variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} className="text-center">
            <Link href="/register" className="btn-gold inline-flex items-center gap-2 px-10 py-4 text-base font-bold" style={{ borderRadius: "14px" }}>
              <Star size={18} /> Join Velora Platinum — ₦9,000 <ArrowRight size={16} />
            </Link>
            <p className="text-[11px] text-white/25 mt-3 uppercase tracking-widest">₦8,000 cashback · Lifetime access · No monthly fees</p>
          </motion.div>
        </div>
      </section>

      {/* ── COMPARISON TABLE ── */}
      <section className="py-16 px-5">
        <div className="max-w-4xl mx-auto">
          <motion.div variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }}
            className="rounded-3xl overflow-hidden border" style={{ borderColor: "rgba(147,51,234,0.15)", background: "rgba(147,51,234,0.02)" }}>
            <div className="px-6 py-4 border-b flex items-center gap-2" style={{ borderColor: "rgba(147,51,234,0.1)", background: "rgba(147,51,234,0.04)" }}>
              <CheckCircle size={14} style={{ color: PRP_L }} />
              <h3 className="font-black text-sm">Plan Comparison</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-white/30">Feature</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest" style={{ color: PRP_L }}>Velora Platinum</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD_HEX }}>Velora Gold</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Registration Fee",      "₦9,000",              "₦14,500"],
                    ["Instant Cashback",      "₦8,000",              "₦12,000"],
                    ["AI Upload Reward",       "₦1,500 / upload",     "₦2,000 / upload"],
                    ["Football Quiz Reward",   "₦4,000 / week",       "₦5,000 / week"],
                    ["AI Lucky Book",          "₦5,000",              "₦10,000"],
                    ["YouTube Earnings",       "Up to ₦20,000",       "Up to ₦40,000"],
                    ["Snapchat Earnings",      "₦1,000",              "₦6,000"],
                    ["Rate & Comment",         "Daily",               "Daily"],
                    ["Read News & Earn",       "Daily",               "Daily"],
                    ["Priority Withdrawal",    "—",                   "✅"],
                    ["Interest-Free Loans",    "✅",                   "✅"],
                    ["Monthly Fees",           "₦0",                  "₦0"],
                    ["Access Duration",        "Lifetime",             "Lifetime"],
                  ].map((row, i) => (
                    <tr key={i} className="border-b" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                      <td className="px-6 py-3 text-xs text-white/55 font-medium">{row[0]}</td>
                      <td className="px-6 py-3 text-xs font-bold" style={{ color: PRP_L }}>{row[1]}</td>
                      <td className="px-6 py-3 text-xs font-bold" style={{ color: GOLD_HEX }}>{row[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="py-20 px-5 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(147,51,234,0.05), transparent)" }} />
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <motion.div initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} viewport={{ once: true, margin: "-80px" }}>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-widest mb-6"
              style={{ background: "rgba(147,51,234,0.12)", border: "1px solid rgba(147,51,234,0.3)", color: PRP_L }}>
              <Flame size={12} /> Limited Slots — Join Today
            </span>
            <h2 className="text-3xl md:text-5xl font-black mb-5 leading-[1.1]">
              Your Future Self<br />
              <span style={{ color: PRP_L }}>Will Thank You.</span>
            </h2>
            <p className="text-base text-white/45 mb-10 max-w-xl mx-auto leading-relaxed">
              Register today and receive your cashback the moment your account is approved.
              Then earn daily — every day is a withdrawal day on Velora.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register?package=prime" className="inline-flex items-center gap-2 justify-center px-10 py-4 text-base font-bold rounded-2xl"
                style={{ background: GOLD_HEX, color: "#000" }}>
                <Crown size={18} /> Join Gold — ₦14,500 <ArrowRight size={16} />
              </Link>
              <Link href="/register" className="btn-gold px-10 py-4 text-base font-bold inline-flex items-center gap-2 justify-center" style={{ borderRadius: "14px" }}>
                <Star size={18} /> Join Platinum — ₦9,000 <ArrowRight size={16} />
              </Link>
            </div>
            <p className="text-[11px] text-white/20 mt-6 uppercase tracking-widest">Bank transfer · Receipt upload · 24hr activation · Lifetime access</p>
          </motion.div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t py-8 px-5" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img src="/velora-logo.jpeg" alt="Velora" className="w-7 h-7 rounded-lg object-cover" />
            <span className="font-bold text-sm">Velora</span>
          </div>
          <p className="text-[11px] text-white/25">© {new Date().getFullYear()} Velora. Global Digital Earning Platform.</p>
          <Link href="/" className="text-[11px] text-white/30 hover:text-white/60 transition-colors flex items-center gap-1">
            <ArrowLeft size={10} /> Back to Home
          </Link>
        </div>
      </footer>
    </div>
  );
}
