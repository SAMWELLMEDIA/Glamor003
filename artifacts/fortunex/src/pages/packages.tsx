import { useState, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import { Link } from "wouter";
import {
  ArrowLeft, CheckCircle, Crown, Zap, Star, TrendingUp,
  Diamond, ShieldCheck, Gift, Sparkles, Flame, ArrowRight,
  Menu, X,
} from "lucide-react";

const GOLD = "#C9A227";
const GOLD_LIGHT = "#E4BC45";

function useCountUp(target: number, duration = 1500, decimals = 0) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  useEffect(() => {
    if (!isInView) return;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(eased * target);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [isInView, target, duration]);

  return { ref, value: count };
}

const sectionReveal = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] } },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const itemReveal = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

/* ─── PRIME FEATURES ─── */
const primeFeatures = [
  { icon: Crown, label: "Glam Fee", value: "₦27,000", sub: "€10" },
  { icon: Gift, label: "Glam Reward", value: "₦27,000", sub: "€10" },
  { icon: Diamond, label: "Glam Associates Bonus", value: "₦16,000", sub: "€8" },
  { icon: TrendingUp, label: "Daily Glam Gains", value: "3×", sub: "Triple your earnings" },
  { icon: ShieldCheck, label: "Upgrade Fee", value: "₦6,000", sub: "€3" },
  { icon: Sparkles, label: "Full GlamAI Access", value: "✅", sub: "AI-powered tools" },
  { icon: Flame, label: "Lifetime Access", value: "∞", sub: "Never pay again" },
  { icon: Zap, label: "Priority Support", value: "⚡", sub: "Fast-track activation" },
];

/* ─── STANDARD FEATURES ─── */
const standardFeatures = [
  { icon: Star, label: "Glam Fee", value: "₦14,000", sub: "€7" },
  { icon: Gift, label: "Glam Link Bonus", value: "₦12,000", sub: "€6" },
  { icon: TrendingUp, label: "GlamLifestyle", value: "€2/hr", sub: "Per hour" },
  { icon: ShieldCheck, label: "GlamScript2Cash", value: "€2", sub: "Per script" },
  { icon: Diamond, label: "1st Indirect Commission", value: "₦400", sub: "Per referral" },
  { icon: Flame, label: "GlamRealTime", value: "€2/hr", sub: "Per hour" },
  { icon: Zap, label: "GlamLingua", value: "€2/hr", sub: "Per hour" },
  { icon: Sparkles, label: "GlamFaceTime", value: "€2/hr", sub: "Per hour" },
  { icon: Crown, label: "GlamWorks", value: "€2/hr", sub: "Per hour" },
  { icon: Gift, label: "GlamDarkMode", value: "€2/hr", sub: "Per hour" },
  { icon: Star, label: "Glam Reward", value: "₦10,000", sub: "€5" },
  { icon: TrendingUp, label: "Total GlamGains", value: "€12/hr", sub: "All streams combined" },
];

/* ─── SOCIAL PROOF ─── */
const socialProof = [
  { num: "50,000+", label: "Active members" },
  { num: "6", label: "Income streams" },
  { num: "24hrs", label: "Activation time" },
  { num: "0", label: "Monthly fees" },
];

import { useRef } from "react";

export default function Packages() {
  const [navSolid, setNavSolid] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setNavSolid(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const { ref: statsRef, value: members } = useCountUp(50000, 2000, 0);

  return (
    <div className="min-h-screen bg-[#0C0900] text-white overflow-x-hidden">
      {/* ─── NAVBAR ─── */}
      <nav
        style={{ transition: "background 0.4s ease, border-color 0.4s ease" }}
        className={`fixed top-0 left-0 right-0 z-50 ${
          navSolid
            ? "bg-[#0C0900]/90 backdrop-blur-xl border-b border-white/[0.07]"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black" style={{ background: GOLD, color: "#0C0900" }}>
              G
            </span>
            <span className="text-white font-semibold text-base tracking-tight">Glamour</span>
          </Link>
          <div className="hidden lg:flex items-center gap-8">
            <Link href="/" className="text-[13px] text-white/60 hover:text-white font-medium transition-colors">Home</Link>
            <Link href="/register" className="btn-gold px-5 py-2 text-[13px]">Get Started</Link>
          </div>
          <div className="lg:hidden flex items-center gap-3">
            <Link href="/register" className="btn-gold px-4 py-1.5 text-xs">Get Started</Link>
            <button onClick={() => setMobileOpen(!mobileOpen)} className="text-white/70 hover:text-white p-1">
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-[#0C0900]/98 backdrop-blur-xl border-t border-white/[0.06] px-6 py-5 flex flex-col gap-5"
          >
            <Link href="/" className="text-left text-sm font-medium text-white/70 hover:text-white transition-colors">Home</Link>
            <Link href="/register" className="text-left text-sm font-bold text-white">Get Started</Link>
          </motion.div>
        )}
      </nav>

      {/* ─── HERO ─── */}
      <section className="relative pt-28 pb-16 px-6 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full opacity-[0.06]" style={{ background: "radial-gradient(circle, #C9A227 0%, transparent 70%)" }} />
        </div>
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-widest mb-6" style={{ background: "rgba(201,162,39,0.12)", border: "1px solid rgba(201,162,39,0.3)", color: GOLD }}>
              <Sparkles size={12} /> Two Packages. One Lifetime. Unlimited Earnings.
            </span>
            <h1 className="text-4xl md:text-6xl font-black leading-[1.1] mb-5">
              Choose Your Path
              <br />
              <span style={{ color: GOLD }}>to Wealth.</span>
            </h1>
            <p className="text-base md:text-lg text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed">
              Every Glamour member gets access to real income streams. The only question is —
              <strong className="text-white font-bold"> how fast do you want to grow?</strong>
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register?package=prime" className="btn-gold px-8 py-3.5 text-[15px] font-bold inline-flex items-center gap-2 justify-center">
                <Crown size={16} /> Get Glam Prime — ₦27,000
              </Link>
              <Link href="/register" className="px-8 py-3.5 text-[15px] font-bold rounded-full inline-flex items-center gap-2 justify-center border border-white/15 hover:border-white/30 text-white/80 hover:text-white transition-all" style={{ background: "rgba(255,255,255,0.04)" }}>
                <Star size={16} /> Get Standard — ₦14,000
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── SOCIAL PROOF BAR ─── */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        ref={statsRef}
        className="max-w-4xl mx-auto px-6 mb-20"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {socialProof.map((s, i) => (
            <motion.div
              key={i}
              variants={itemReveal}
              className="rounded-2xl p-5 text-center border"
              style={{ background: "rgba(201,162,39,0.04)", borderColor: "rgba(201,162,39,0.12)" }}
            >
              <p className="text-2xl font-black mb-1" style={{ color: GOLD }}>{s.num}</p>
              <p className="text-[11px] text-white/40 uppercase tracking-widest font-bold">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ─── GLAM PRIME SECTION ─── */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="mb-12"
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest" style={{ background: "rgba(201,162,39,0.15)", border: "1px solid rgba(201,162,39,0.3)", color: GOLD }}>
                <Crown size={10} /> Most Popular
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest" style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)", color: "#f87171" }}>
                <Flame size={10} /> NEW RELEASE
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black mb-4">
              Glam Prime <span style={{ color: GOLD }}>Package</span>
            </h2>
            <p className="text-base text-white/50 max-w-xl leading-relaxed">
              The elite package for serious earners. 3× daily gains, full GlamAI access, doubled bonuses, and priority activation.
              <strong className="text-white block mt-2">This is where the top earners start.</strong>
            </p>
          </motion.div>

          {/* Prime Image + Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
            <motion.div
              variants={sectionReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
              className="relative rounded-3xl overflow-hidden border group"
              style={{ borderColor: "rgba(201,162,39,0.3)", background: "rgba(201,162,39,0.03)" }}
            >
              <img
                src="/glam-prime-package.jpg"
                alt="Glam Prime Package"
                className="w-full h-full object-cover min-h-[480px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0C0900] via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="flex items-end gap-3 mb-2">
                  <span className="text-3xl font-bold mb-0.5" style={{ color: GOLD }}>₦</span>
                  <span className="text-5xl font-black">27,000</span>
                </div>
                <p className="text-xs text-white/40 mb-1">NGN · One-time · No monthly fees · Lifetime</p>
                <p className="text-sm text-white/60">
                  <strong style={{ color: GOLD }}>₦18,000 Welcome Bonus</strong> on activation
                </p>
              </div>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {primeFeatures.map((f, i) => {
                const Icon = f.icon;
                return (
                  <motion.div
                    key={i}
                    variants={itemReveal}
                    className="rounded-2xl p-5 border flex items-start gap-3.5"
                    style={{ background: "rgba(201,162,39,0.03)", borderColor: "rgba(201,162,39,0.12)" }}
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(201,162,39,0.12)", border: "1px solid rgba(201,162,39,0.25)" }}>
                      <Icon size={18} style={{ color: GOLD }} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-0.5">{f.label}</p>
                      <p className="text-lg font-black truncate" style={{ color: GOLD }}>{f.value}</p>
                      <p className="text-[11px] text-white/40">{f.sub}</p>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          {/* Prime CTA */}
          <motion.div
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="text-center mb-4"
          >
            <Link href="/register?package=prime" className="btn-gold px-10 py-4 text-base font-bold inline-flex items-center gap-2">
              <Crown size={18} /> Claim Glam Prime Now — ₦27,000
              <ArrowRight size={16} />
            </Link>
            <p className="text-[11px] text-white/30 mt-3 uppercase tracking-widest font-bold">Only ₦27,000 one-time. Never pay again.</p>
          </motion.div>
        </div>
      </section>

      {/* ─── DIVIDER ─── */}
      <div className="max-w-6xl mx-auto px-6">
        <div className="h-px w-full" style={{ background: "linear-gradient(90deg, transparent, rgba(201,162,39,0.2), transparent)" }} />
      </div>

      {/* ─── STANDARD SECTION ─── */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="mb-12"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}>
              <Star size={10} /> Starter Plan
            </span>
            <h2 className="text-3xl md:text-5xl font-black mb-4">
              Standard <span style={{ color: GOLD }}>Package</span>
            </h2>
            <p className="text-base text-white/50 max-w-xl leading-relaxed">
              The perfect entry point. Every income stream, every earning channel, every opportunity —
              just at the standard rate. Start here and upgrade anytime.
            </p>
          </motion.div>

          {/* Standard Image + Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
            <motion.div
              variants={sectionReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
              className="relative rounded-3xl overflow-hidden border group"
              style={{ borderColor: "rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" }}
            >
              <img
                src="/glam-earning-structure.jpg"
                alt="Glam Earning Structure"
                className="w-full h-full object-cover min-h-[480px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0C0900] via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="flex items-end gap-3 mb-2">
                  <span className="text-3xl font-bold mb-0.5" style={{ color: GOLD }}>₦</span>
                  <span className="text-5xl font-black">14,000</span>
                </div>
                <p className="text-xs text-white/40 mb-1">NGN · One-time · No monthly fees · Lifetime</p>
                <p className="text-sm text-white/60">
                  <strong style={{ color: GOLD }}>₦12,000 Welcome Bonus</strong> on activation
                </p>
              </div>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {standardFeatures.map((f, i) => {
                const Icon = f.icon;
                return (
                  <motion.div
                    key={i}
                    variants={itemReveal}
                    className="rounded-2xl p-5 border flex items-start gap-3.5"
                    style={{ background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.08)" }}
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
                      <Icon size={18} style={{ color: "rgba(255,255,255,0.5)" }} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-0.5">{f.label}</p>
                      <p className="text-lg font-black truncate" style={{ color: GOLD }}>{f.value}</p>
                      <p className="text-[11px] text-white/40">{f.sub}</p>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          {/* Standard CTA */}
          <motion.div
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="text-center mb-4"
          >
            <Link href="/register" className="px-10 py-4 text-base font-bold rounded-full inline-flex items-center gap-2 border border-white/15 hover:border-white/30 text-white/80 hover:text-white transition-all" style={{ background: "rgba(255,255,255,0.04)" }}>
              <Star size={18} /> Get Standard Now — ₦14,000
              <ArrowRight size={16} />
            </Link>
            <p className="text-[11px] text-white/30 mt-3 uppercase tracking-widest font-bold">Only ₦14,000 one-time. Never pay again.</p>
          </motion.div>
        </div>
      </section>

      {/* ─── COMPARISON ─── */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="rounded-3xl overflow-hidden border"
            style={{ borderColor: "rgba(201,162,39,0.15)", background: "rgba(201,162,39,0.02)" }}
          >
            <div className="px-6 py-4 border-b flex items-center gap-2" style={{ borderColor: "rgba(201,162,39,0.1)", background: "rgba(201,162,39,0.03)" }}>
              <Diamond size={14} style={{ color: GOLD }} />
              <h3 className="font-black text-sm text-white">Quick Comparison</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-white/30">Feature</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-white/30">Standard</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-white/30">Glam Prime</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Registration Fee", "₦14,000", "₦27,000"],
                    ["Welcome Bonus", "₦12,000", "₦18,000"],
                    ["Daily Gains", "Standard rate", "3× rate"],
                    ["GlamAI Access", "Basic", "Full"],
                    ["Glam Fee Bonus", "₦14,000", "₦27,000"],
                    ["Associates Bonus", "₦14,000", "₦16,000"],
                    ["Lifetime Access", "✅", "✅"],
                    ["Priority Support", "—", "✅"],
                    ["Upgrade Option", "Anytime", "Already max"],
                  ].map((row, i) => (
                    <tr key={i} className="border-b" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                      <td className="px-6 py-3 text-xs text-white/60 font-medium">{row[0]}</td>
                      <td className="px-6 py-3 text-xs text-white/40">{row[1]}</td>
                      <td className="px-6 py-3 text-xs font-bold" style={{ color: GOLD }}>{row[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── FINAL CTA ─── */}
      <section className="py-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-[0.05]" style={{ background: "radial-gradient(circle, #C9A227 0%, transparent 70%)" }} />
        </div>
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true, margin: "-80px" }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-widest mb-6" style={{ background: "rgba(201,162,39,0.12)", border: "1px solid rgba(201,162,39,0.3)", color: GOLD }}>
              <Flame size={12} /> Limited Slots — Join Today
            </span>
            <h2 className="text-3xl md:text-5xl font-black mb-5 leading-[1.1]">
              Your Future Self
              <br />
              <span style={{ color: GOLD }}>Will Thank You.</span>
            </h2>
            <p className="text-base md:text-lg text-white/50 mb-10 max-w-xl mx-auto leading-relaxed">
              Thousands of Africans are already earning through Glamour. The platform is real. The income is real.
              The only thing missing is <strong className="text-white">you</strong>.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register?package=prime" className="btn-gold px-10 py-4 text-base font-bold inline-flex items-center gap-2 justify-center">
                <Crown size={18} /> Get Glam Prime — ₦27,000
                <ArrowRight size={16} />
              </Link>
              <Link href="/register" className="px-10 py-4 text-base font-bold rounded-full inline-flex items-center gap-2 justify-center border border-white/15 hover:border-white/30 text-white/80 hover:text-white transition-all" style={{ background: "rgba(255,255,255,0.04)" }}>
                <Star size={18} /> Get Standard — ₦14,000
                <ArrowRight size={16} />
              </Link>
            </div>
            <p className="text-[11px] text-white/25 mt-6 uppercase tracking-widest font-bold">
              Sterling Bank · Glamour Fee FLW · 8810780504 · Receipt upload · 24hr activation
            </p>
          </motion.div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="border-t py-8 px-6" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black" style={{ background: GOLD, color: "#0C0900" }}>
              G
            </span>
            <span className="text-white font-semibold text-sm tracking-tight">Glamour</span>
          </div>
          <p className="text-[11px] text-white/25">
            © 2026 Glamour Platform. All rights reserved.
          </p>
          <Link href="/" className="text-[11px] text-white/30 hover:text-white/60 transition-colors flex items-center gap-1">
            <ArrowLeft size={10} /> Back to Home
          </Link>
        </div>
      </footer>
    </div>
  );
}
