import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, User, Mail, Phone, Eye, EyeOff, Lock, Check, Sparkles, Crown, Globe, TrendingUp, Zap, Gift, Video, DollarSign, Calendar, Briefcase, Globe2, BarChart3 } from "lucide-react";

const PURPLE = "#9333EA";
const DARK = "#08000F";

const streams = [
  { icon: Video, label: "AI Video" },
  { icon: DollarSign, label: "Dollar Pay" },
  { icon: Calendar, label: "Daily Cash" },
  { icon: Briefcase, label: "Remote Gigs" },
  { icon: Globe2, label: "Content" },
  { icon: BarChart3, label: "Global" },
  { icon: Zap, label: "Micro Tasks" },
  { icon: Gift, label: "Referrals" },
];

export function Immersive() {
  const [showPw, setShowPw] = useState(false);
  const [pkg, setPkg] = useState<"platinum" | "gold">("platinum");
  const [step, setStep] = useState(1);

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden" style={{ background: DARK, fontFamily: "Poppins, sans-serif" }}>
      {/* Background: Animated mesh gradient */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-full h-full" style={{ background: "radial-gradient(ellipse 80% 60% at 20% 40%, rgba(147,51,234,0.15) 0%, transparent 60%)" }} />
        <div className="absolute top-0 right-0 w-full h-full" style={{ background: "radial-gradient(ellipse 60% 80% at 80% 60%, rgba(168,85,247,0.1) 0%, transparent 50%)" }} />
        <div className="absolute bottom-0 left-1/2 w-full h-full -translate-x-1/2" style={{ background: "radial-gradient(ellipse 50% 40% at 50% 100%, rgba(147,51,234,0.08) 0%, transparent 60%)" }} />
        
        {/* Floating orbs */}
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full blur-3xl"
            style={{
              width: 200 + Math.random() * 300,
              height: 200 + Math.random() * 300,
              background: i % 2 === 0 ? "rgba(147,51,234,0.08)" : "rgba(168,85,247,0.06)",
              left: `${10 + Math.random() * 80}%`,
              top: `${10 + Math.random() * 80}%`,
            }}
            animate={{
              x: [0, 50, -30, 0],
              y: [0, -40, 30, 0],
              scale: [1, 1.2, 0.9, 1],
            }}
            transition={{
              duration: 8 + Math.random() * 6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Grid overlay */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: `linear-gradient(rgba(147,51,234,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(147,51,234,0.3) 1px, transparent 1px)`,
        backgroundSize: '60px 60px',
      }} />

      {/* Content */}
      <div className="relative z-10 w-full max-w-5xl mx-auto flex items-center gap-16 px-8">
        {/* Left: Floating info */}
        <div className="hidden lg:block flex-1">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Logo */}
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: PURPLE, boxShadow: `0 0 40px rgba(147,51,234,0.3)` }}>
                <span className="text-white font-black text-2xl">V</span>
              </div>
              <div>
                <span className="text-white font-bold text-2xl block">Velora</span>
                <span className="text-white/30 text-xs">The Digital Cosmic Force</span>
              </div>
            </div>

            <h1 className="text-white font-black text-5xl leading-tight mb-4">
              Your <span style={{ color: PURPLE }}>Phone</span>
              <br />
              Is a Paycheck
            </h1>
            <p className="text-white/40 text-base max-w-sm mb-8">
              8 income streams. Earn in dollars. Withdraw daily.
              <br />
              <span className="text-white/60">One-time fee. Lifetime access.</span>
            </p>

            {/* Stats row */}
            <div className="flex items-center gap-6 mb-8">
              <div>
                <p className="text-white font-black text-2xl">250K+</p>
                <p className="text-white/30 text-xs">Members</p>
              </div>
              <div className="w-px h-10" style={{ background: "rgba(255,255,255,0.08)" }} />
              <div>
                <p className="text-white font-black text-2xl">8</p>
                <p className="text-white/30 text-xs">Income Streams</p>
              </div>
              <div className="w-px h-10" style={{ background: "rgba(255,255,255,0.08)" }} />
              <div>
                <p className="text-white font-black text-2xl">24/7</p>
                <p className="text-white/30 text-xs">Withdrawals</p>
              </div>
            </div>

            {/* Income stream pills */}
            <div className="flex flex-wrap gap-2">
              {streams.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + i * 0.08 }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                  style={{ background: "rgba(147,51,234,0.1)", border: "1px solid rgba(147,51,234,0.15)", color: "rgba(255,255,255,0.6)" }}
                >
                  <s.icon size={12} style={{ color: PURPLE }} />
                  {s.label}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right: Floating card */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="w-full max-w-md"
        >
          {/* Glass card */}
          <div className="rounded-3xl p-8 relative" style={{
            background: "rgba(8,0,15,0.7)",
            border: "1px solid rgba(147,51,234,0.15)",
            backdropFilter: "blur(40px)",
            boxShadow: "0 0 80px rgba(147,51,234,0.1), inset 0 1px 0 rgba(255,255,255,0.05)",
          }}>
            {/* Glow top edge */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(147,51,234,0.4), transparent)" }} />

            {/* Step dots */}
            <div className="flex items-center justify-center gap-2 mb-6">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full transition-all" style={{ background: s === 1 ? PURPLE : "rgba(255,255,255,0.1)" }} />
                  {s < 3 && <div className="w-6 h-px" style={{ background: s === 1 ? PURPLE : "rgba(255,255,255,0.05)" }} />}
                </div>
              ))}
            </div>

            <h2 className="text-white font-bold text-xl text-center mb-1">Get Started</h2>
            <p className="text-white/30 text-sm text-center mb-6">Join Velora in 60 seconds</p>

            {/* Country badge */}
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full" style={{ background: "rgba(147,51,234,0.08)", border: "1px solid rgba(147,51,234,0.12)" }}>
                <span className="text-lg">🇳🇬</span>
                <span className="text-white text-sm font-medium">Nigeria</span>
                <span className="text-white/30">·</span>
                <span className="text-sm font-bold" style={{ color: PURPLE }}>₦9,000</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-bold" style={{ background: "rgba(147,51,234,0.15)", color: PURPLE }}>Platinum</span>
              </div>
            </div>

            {/* Form */}
            <div className="space-y-3.5">
              <div className="relative">
                <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/15" />
                <input type="text" placeholder="Full name" className="w-full pl-11 pr-4 py-3 rounded-xl text-sm text-white placeholder-white/20 outline-none" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }} />
              </div>
              <div className="relative">
                <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/15" />
                <input type="email" placeholder="Email address" className="w-full pl-11 pr-4 py-3 rounded-xl text-sm text-white placeholder-white/20 outline-none" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }} />
              </div>
              <div className="relative">
                <Phone size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/15" />
                <input type="tel" placeholder="Phone number" className="w-full pl-11 pr-4 py-3 rounded-xl text-sm text-white placeholder-white/20 outline-none" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }} />
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/15" />
                <input type={showPw ? "text" : "password"} placeholder="Password" className="w-full pl-11 pr-12 py-3 rounded-xl text-sm text-white placeholder-white/20 outline-none" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }} />
                <button onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/50 text-[10px] font-bold uppercase">
                  {showPw ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Plans */}
            <div className="mt-5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/20 mb-3 text-center">Choose Plan</p>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setPkg("platinum")} className="rounded-xl p-3 text-center transition-all" style={{ background: pkg === "platinum" ? "rgba(147,51,234,0.12)" : "rgba(255,255,255,0.02)", border: pkg === "platinum" ? `1px solid ${PURPLE}` : "1px solid rgba(255,255,255,0.05)" }}>
                  <p className="text-[10px] font-bold text-white/50 mb-1">PLATINUM</p>
                  <p className="text-white font-black text-lg">₦9,000</p>
                  <p className="text-[9px] text-white/30 mt-0.5">₦8,000 bonus</p>
                </button>
                <button onClick={() => setPkg("gold")} className="rounded-xl p-3 text-center transition-all" style={{ background: pkg === "gold" ? "rgba(147,51,234,0.12)" : "rgba(255,255,255,0.02)", border: pkg === "gold" ? `1px solid ${PURPLE}` : "1px solid rgba(255,255,255,0.05)" }}>
                  <p className="text-[10px] font-bold text-white/50 mb-1 flex items-center justify-center gap-1">GOLD <Crown size={10} style={{ color: PURPLE }} /></p>
                  <p className="text-white font-black text-lg">₦14,500</p>
                  <p className="text-[9px] text-white/30 mt-0.5">₦12,000 bonus</p>
                </button>
              </div>
            </div>

            <button className="w-full mt-5 py-3.5 rounded-2xl font-black text-sm text-white transition-all hover:opacity-90 flex items-center justify-center gap-2" style={{ background: PURPLE, boxShadow: `0 8px 32px rgba(147,51,234,0.3)` }}>
              Continue <ArrowRight size={16} />
            </button>

            <p className="text-center text-white/15 text-xs mt-4">
              Have an account? <span className="text-white/30 hover:text-white/50 cursor-pointer transition-colors">Sign in</span>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
