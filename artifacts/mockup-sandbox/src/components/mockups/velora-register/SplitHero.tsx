import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, User, Mail, Phone, Eye, EyeOff, Lock, Globe, Check, Sparkles, TrendingUp, Crown, Zap, Gift, Video, DollarSign, Calendar, Briefcase, Globe2, BarChart3 } from "lucide-react";

const PURPLE = "#9333EA";
const DARK = "#08000F";
const DARKER = "#05010A";

const streams = [
  { icon: Video, label: "AI Video Creation" },
  { icon: DollarSign, label: "Dollar Earnings" },
  { icon: Calendar, label: "Daily Withdrawals" },
  { icon: Briefcase, label: "Remote Gigs" },
  { icon: Globe2, label: "Content Monetization" },
  { icon: BarChart3, label: "Global Access" },
  { icon: Zap, label: "Micro Tasks" },
  { icon: Gift, label: "Referral Rewards" },
];

export function SplitHero() {
  const [step, setStep] = useState(1);
  const [showPw, setShowPw] = useState(false);
  const [pkg, setPkg] = useState<"platinum" | "gold">("platinum");

  return (
    <div className="min-h-screen flex" style={{ background: DARK, fontFamily: "Poppins, sans-serif" }}>
      {/* LEFT: Hero Panel */}
      <div className="hidden lg:flex flex-col justify-center relative w-1/2 overflow-hidden" style={{ background: DARKER }}>
        {/* Animated particles */}
        <div className="absolute inset-0 overflow-hidden">
          {Array.from({ length: 20 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                width: 2 + Math.random() * 4,
                height: 2 + Math.random() * 4,
                background: PURPLE,
                opacity: 0.3,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -30, 0],
                opacity: [0.2, 0.5, 0.2],
              }}
              transition={{
                duration: 3 + Math.random() * 4,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>

        {/* Radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full" style={{ background: `radial-gradient(circle, rgba(147,51,234,0.15) 0%, transparent 70%)` }} />

        <div className="relative z-10 px-16">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: PURPLE }}>
              <span className="text-white font-black text-lg">V</span>
            </div>
            <span className="text-white font-bold text-xl">Velora</span>
          </div>

          {/* Headline */}
          <h1 className="text-white font-black text-4xl leading-tight mb-4">
            Turn Your Phone
            <br />
            Into a <span style={{ color: PURPLE }}>Daily Paycheck</span>
          </h1>
          <p className="text-white/50 text-sm max-w-sm mb-10">
            Join thousands of Africans earning daily through 8 verified income streams.
            One-time fee. Lifetime access.
          </p>

          {/* Income streams grid */}
          <div className="grid grid-cols-2 gap-3 max-w-sm">
            {streams.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl"
                style={{ background: "rgba(147,51,234,0.08)", border: "1px solid rgba(147,51,234,0.12)" }}
              >
                <s.icon size={14} style={{ color: PURPLE }} />
                <span className="text-white/70 text-xs font-medium">{s.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT: Form Panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 lg:p-12 relative">
        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-8">
          {[
            { n: 1, label: "Details" },
            { n: 2, label: "Payment" },
            { n: 3, label: "Receipt" },
          ].map((s, i) => (
            <div key={s.n} className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${step === s.n ? "text-white" : step > s.n ? "text-white" : "text-white/40"}`} style={{ background: step === s.n ? PURPLE : step > s.n ? "rgba(147,51,234,0.3)" : "rgba(255,255,255,0.06)" }}>
                  {step > s.n ? <Check size={14} /> : s.n}
                </div>
                <span className={`text-sm font-medium ${step === s.n ? "text-white" : "text-white/40"}`}>{s.label}</span>
              </div>
              {i < 2 && <div className="w-8 h-px" style={{ background: step > s.n ? PURPLE : "rgba(255,255,255,0.08)" }} />}
            </div>
          ))}
        </div>

        {/* Country pill */}
        <div className="flex items-center gap-2 px-4 py-2 rounded-full mb-6" style={{ background: "rgba(147,51,234,0.08)", border: "1px solid rgba(147,51,234,0.15)" }}>
          <span className="text-lg">🇳🇬</span>
          <span className="text-white text-sm font-medium">Nigeria</span>
          <span className="text-white/40 text-sm mx-2">·</span>
          <span className="text-sm font-bold" style={{ color: PURPLE }}>₦9,000</span>
          <span className="text-white/40 text-xs">NGN</span>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded ml-2" style={{ background: "rgba(147,51,234,0.15)", color: PURPLE }}>Velora Platinum</span>
        </div>

        {/* Form Card */}
        <div className="w-full max-w-md rounded-3xl p-8" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", backdropFilter: "blur(20px)" }}>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(147,51,234,0.12)", border: "1px solid rgba(147,51,234,0.2)" }}>
              <Sparkles size={18} style={{ color: PURPLE }} />
            </div>
            <h2 className="text-white font-bold text-xl">Create Your Account</h2>
          </div>
          <p className="text-white/40 text-sm mb-6">Join thousands earning daily on Velora. One-time fee, lifetime access.</p>

          <div className="flex items-center gap-2 mb-6 px-3 py-2 rounded-xl" style={{ background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.12)" }}>
            <Gift size={14} style={{ color: "#22c55e" }} />
            <span className="text-xs font-medium" style={{ color: "#22c55e" }}>Welcome Bonus: ₦8,000 NGN</span>
          </div>

          {/* Form */}
          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-1.5 block">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                <input type="text" placeholder="e.g. Chiamaka Obi" className="w-full pl-11 pr-4 py-3 rounded-xl text-sm text-white placeholder-white/20 outline-none transition-colors focus:border-purple-500" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }} />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-1.5 block">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                <input type="email" placeholder="you@example.com" className="w-full pl-11 pr-4 py-3 rounded-xl text-sm text-white placeholder-white/20 outline-none transition-colors focus:border-purple-500" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }} />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-1.5 block">Phone Number</label>
              <div className="relative">
                <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                <input type="tel" placeholder="08012345678" className="w-full pl-11 pr-4 py-3 rounded-xl text-sm text-white placeholder-white/20 outline-none transition-colors focus:border-purple-500" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }} />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-1.5 block">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                <input type={showPw ? "text" : "password"} placeholder="Create a secure password" className="w-full pl-11 pr-12 py-3 rounded-xl text-sm text-white placeholder-white/20 outline-none transition-colors focus:border-purple-500" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }} />
                <button onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 text-xs font-medium">
                  {showPw ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>
          </div>

          {/* Package selection */}
          <div className="mt-6">
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-3 block">Choose Your Plan</label>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setPkg("platinum")} className="rounded-xl p-4 text-left transition-all" style={{ background: pkg === "platinum" ? "rgba(147,51,234,0.12)" : "rgba(255,255,255,0.03)", border: pkg === "platinum" ? `1px solid ${PURPLE}` : "1px solid rgba(255,255,255,0.06)" }}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center" style={{ borderColor: pkg === "platinum" ? PURPLE : "rgba(255,255,255,0.2)" }}>
                    {pkg === "platinum" && <div className="w-2.5 h-2.5 rounded-full" style={{ background: PURPLE }} />}
                  </div>
                  <span className="text-white text-xs font-bold">Platinum</span>
                </div>
                <p className="text-white font-black text-lg">₦9,000</p>
                <p className="text-white/40 text-[10px] mt-1">₦8,000 cashback · 8 income streams</p>
              </button>
              <button onClick={() => setPkg("gold")} className="rounded-xl p-4 text-left transition-all" style={{ background: pkg === "gold" ? "rgba(147,51,234,0.12)" : "rgba(255,255,255,0.03)", border: pkg === "gold" ? `1px solid ${PURPLE}` : "1px solid rgba(255,255,255,0.06)" }}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center" style={{ borderColor: pkg === "gold" ? PURPLE : "rgba(255,255,255,0.2)" }}>
                    {pkg === "gold" && <div className="w-2.5 h-2.5 rounded-full" style={{ background: PURPLE }} />}
                  </div>
                  <span className="text-white text-xs font-bold">Gold</span>
                  <Crown size={12} style={{ color: PURPLE }} />
                </div>
                <p className="text-white font-black text-lg">₦14,500</p>
                <p className="text-white/40 text-[10px] mt-1">₦12,000 cashback · Priority support</p>
              </button>
            </div>
          </div>

          {/* Submit */}
          <button className="w-full mt-6 py-3.5 rounded-2xl font-black text-sm text-white transition-all hover:opacity-90 flex items-center justify-center gap-2" style={{ background: PURPLE }}>
            Continue to Payment <ArrowRight size={16} />
          </button>

          <p className="text-center text-white/20 text-xs mt-4">
            Already have an account? <span className="text-white/40 hover:text-white/60 cursor-pointer transition-colors">Sign in</span>
          </p>
        </div>
      </div>
    </div>
  );
}
