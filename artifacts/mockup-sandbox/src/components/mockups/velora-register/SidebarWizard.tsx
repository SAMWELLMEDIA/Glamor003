import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, User, Mail, Phone, Eye, EyeOff, Lock, Check, Sparkles, Crown, ChevronRight, Globe, Video, DollarSign, Calendar, Briefcase, Globe2, BarChart3, Zap, Gift } from "lucide-react";

const PURPLE = "#9333EA";
const DARK = "#08000F";
const SIDEBAR = "#0a0318";

const steps = [
  { id: 1, label: "Your Details", desc: "Basic info" },
  { id: 2, label: "Choose Plan", desc: "Select package" },
  { id: 3, label: "Payment", desc: "Bank transfer" },
  { id: 4, label: "Upload Receipt", desc: "Get activated" },
];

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

export function SidebarWizard() {
  const [activeStep, setActiveStep] = useState(1);
  const [showPw, setShowPw] = useState(false);
  const [pkg, setPkg] = useState<"platinum" | "gold">("platinum");
  const [completed, setCompleted] = useState<Set<number>>(new Set());

  return (
    <div className="min-h-screen flex" style={{ background: DARK, fontFamily: "Poppins, sans-serif" }}>
      {/* SIDEBAR */}
      <div className="hidden lg:flex flex-col w-80 fixed left-0 top-0 h-screen" style={{ background: SIDEBAR, borderRight: "1px solid rgba(147,51,234,0.08)" }}>
        {/* Logo */}
        <div className="px-8 pt-8 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: PURPLE }}>
              <span className="text-white font-black text-lg">V</span>
            </div>
            <div>
              <span className="text-white font-bold text-lg">Velora</span>
              <span className="text-white/30 text-[10px] block -mt-0.5">Digital Cosmic Force</span>
            </div>
          </div>
        </div>

        {/* Stepper */}
        <div className="px-8 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/20 mb-4">Registration Steps</p>
          <div className="space-y-0">
            {steps.map((s, i) => {
              const isActive = activeStep === s.id;
              const isDone = completed.has(s.id);
              const isFuture = s.id > activeStep && !completed.has(s.id);
              return (
                <div key={s.id} className="flex gap-3 relative">
                  {/* Connector line */}
                  {i < steps.length - 1 && (
                    <div className="absolute left-[15px] top-[40px] w-px h-[calc(100%-20px)]" style={{ background: isDone ? PURPLE : "rgba(255,255,255,0.05)" }} />
                  )}
                  
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all flex-shrink-0 ${isDone ? "text-white" : isActive ? "text-white" : "text-white/30"}`} style={{ background: isDone || isActive ? PURPLE : "rgba(255,255,255,0.05)", border: isActive ? `2px solid ${PURPLE}` : "none", boxShadow: isActive ? `0 0 20px rgba(147,51,234,0.3)` : "none" }}>
                      {isDone ? <Check size={14} /> : s.id}
                    </div>
                  </div>
                  
                  <div className="pb-6 flex-1">
                    <p className={`text-sm font-semibold transition-colors ${isActive ? "text-white" : isDone ? "text-white/60" : "text-white/30"}`}>{s.label}</p>
                    <p className={`text-xs transition-colors ${isActive ? "text-white/40" : "text-white/20"}`}>{s.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom info */}
        <div className="px-8 pb-8">
          <div className="rounded-2xl p-4" style={{ background: "rgba(147,51,234,0.06)", border: "1px solid rgba(147,51,234,0.1)" }}>
            <p className="text-white/40 text-xs mb-2">Need help?</p>
            <p className="text-white/60 text-xs">Contact support on WhatsApp for instant assistance with your registration.</p>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 lg:ml-80 flex flex-col">
        {/* Top bar */}
        <div className="flex items-center justify-between px-8 py-6">
          <div className="lg:hidden flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: PURPLE }}>
              <span className="text-white font-black text-sm">V</span>
            </div>
            <span className="text-white font-bold">Velora</span>
          </div>
          
          {/* Country selector */}
          <div className="flex items-center gap-2 px-4 py-2 rounded-full ml-auto" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <span className="text-lg">🇳🇬</span>
            <span className="text-white text-sm font-medium">Nigeria</span>
            <span className="text-white/30">·</span>
            <span className="text-sm font-bold" style={{ color: PURPLE }}>₦9,000</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded font-bold" style={{ background: "rgba(147,51,234,0.12)", color: PURPLE }}>Platinum</span>
          </div>
        </div>

        {/* Content area */}
        <div className="flex-1 flex items-center justify-center px-8 pb-12">
          <AnimatePresence mode="wait">
            {activeStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="w-full max-w-lg"
              >
                <div className="mb-8">
                  <h1 className="text-white font-black text-3xl mb-2">Create Your Account</h1>
                  <p className="text-white/40 text-sm">Enter your details to get started with Velora</p>
                </div>

                <div className="flex items-center gap-2 mb-6 px-3 py-2 rounded-xl w-fit" style={{ background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.1)" }}>
                  <Gift size={14} style={{ color: "#22c55e" }} />
                  <span className="text-xs font-medium" style={{ color: "#22c55e" }}>Welcome Bonus: ₦8,000 NGN</span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2 block">Full Name</label>
                    <div className="relative">
                      <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/15" />
                      <input type="text" placeholder="e.g. Chiamaka Obi" className="w-full pl-11 pr-4 py-3.5 rounded-xl text-sm text-white placeholder-white/20 outline-none transition-all focus:border-purple-500" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }} />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2 block">Email Address</label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/15" />
                      <input type="email" placeholder="you@example.com" className="w-full pl-11 pr-4 py-3.5 rounded-xl text-sm text-white placeholder-white/20 outline-none" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }} />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2 block">Phone Number</label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/15" />
                      <input type="tel" placeholder="08012345678" className="w-full pl-11 pr-4 py-3.5 rounded-xl text-sm text-white placeholder-white/20 outline-none" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }} />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2 block">Password</label>
                    <div className="relative">
                      <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/15" />
                      <input type={showPw ? "text" : "password"} placeholder="Create a secure password" className="w-full pl-11 pr-12 py-3.5 rounded-xl text-sm text-white placeholder-white/20 outline-none" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }} />
                      <button onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/50 text-xs font-bold">
                        {showPw ? "HIDE" : "SHOW"}
                      </button>
                    </div>
                  </div>
                </div>

                <button onClick={() => { setCompleted(new Set([1])); setActiveStep(2); }} className="mt-8 w-full py-4 rounded-2xl font-black text-sm text-white transition-all hover:opacity-90 flex items-center justify-center gap-2" style={{ background: PURPLE }}>
                  Continue to Plan Selection <ArrowRight size={16} />
                </button>
              </motion.div>
            )}

            {activeStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="w-full max-w-lg"
              >
                <div className="mb-8">
                  <h1 className="text-white font-black text-3xl mb-2">Choose Your Plan</h1>
                  <p className="text-white/40 text-sm">Select the package that fits your earning goals</p>
                </div>

                <div className="space-y-4">
                  <button onClick={() => setPkg("platinum")} className="w-full rounded-2xl p-6 text-left transition-all flex items-start gap-4" style={{ background: pkg === "platinum" ? "rgba(147,51,234,0.08)" : "rgba(255,255,255,0.02)", border: pkg === "platinum" ? `2px solid ${PURPLE}` : "1px solid rgba(255,255,255,0.06)" }}>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: pkg === "platinum" ? "rgba(147,51,234,0.15)" : "rgba(255,255,255,0.05)", border: "1px solid rgba(147,51,234,0.2)" }}>
                      <Sparkles size={22} style={{ color: PURPLE }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="text-white font-bold text-lg">Velora Platinum</h3>
                        <div className="w-6 h-6 rounded-full border-2 flex items-center justify-center" style={{ borderColor: pkg === "platinum" ? PURPLE : "rgba(255,255,255,0.2)" }}>
                          {pkg === "platinum" && <div className="w-3.5 h-3.5 rounded-full" style={{ background: PURPLE }} />}
                        </div>
                      </div>
                      <p className="text-white font-black text-2xl mb-2">₦9,000 <span className="text-white/30 text-sm font-normal">NGN</span></p>
                      <div className="flex flex-wrap gap-2">
                        <span className="text-[10px] px-2 py-1 rounded font-medium" style={{ background: "rgba(147,51,234,0.1)", color: PURPLE }}>₦8,000 cashback</span>
                        <span className="text-[10px] px-2 py-1 rounded font-medium" style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.4)" }}>8 income streams</span>
                        <span className="text-[10px] px-2 py-1 rounded font-medium" style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.4)" }}>Daily withdrawals</span>
                      </div>
                    </div>
                  </button>

                  <button onClick={() => setPkg("gold")} className="w-full rounded-2xl p-6 text-left transition-all flex items-start gap-4" style={{ background: pkg === "gold" ? "rgba(147,51,234,0.08)" : "rgba(255,255,255,0.02)", border: pkg === "gold" ? `2px solid ${PURPLE}` : "1px solid rgba(255,255,255,0.06)" }}>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: pkg === "gold" ? "rgba(147,51,234,0.15)" : "rgba(255,255,255,0.05)", border: "1px solid rgba(147,51,234,0.2)" }}>
                      <Crown size={22} style={{ color: PURPLE }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="text-white font-bold text-lg">Velora Gold</h3>
                        <div className="w-6 h-6 rounded-full border-2 flex items-center justify-center" style={{ borderColor: pkg === "gold" ? PURPLE : "rgba(255,255,255,0.2)" }}>
                          {pkg === "gold" && <div className="w-3.5 h-3.5 rounded-full" style={{ background: PURPLE }} />}
                        </div>
                      </div>
                      <p className="text-white font-black text-2xl mb-2">₦14,500 <span className="text-white/30 text-sm font-normal">NGN</span></p>
                      <div className="flex flex-wrap gap-2">
                        <span className="text-[10px] px-2 py-1 rounded font-medium" style={{ background: "rgba(147,51,234,0.1)", color: PURPLE }}>₦12,000 cashback</span>
                        <span className="text-[10px] px-2 py-1 rounded font-medium" style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.4)" }}>8 income streams</span>
                        <span className="text-[10px] px-2 py-1 rounded font-medium" style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.4)" }}>Priority support</span>
                      </div>
                    </div>
                  </button>
                </div>

                {/* Income streams preview */}
                <div className="mt-6">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/20 mb-3">What's Included</p>
                  <div className="grid grid-cols-4 gap-2">
                    {streams.map((s) => (
                      <div key={s.label} className="flex flex-col items-center gap-1.5 p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
                        <s.icon size={16} style={{ color: PURPLE }} />
                        <span className="text-white/40 text-[10px] text-center leading-tight">{s.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 mt-8">
                  <button onClick={() => { setActiveStep(1); setCompleted(new Set()); }} className="px-6 py-4 rounded-2xl font-bold text-sm text-white/50 transition-all hover:text-white/70" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    Back
                  </button>
                  <button onClick={() => { setCompleted(new Set([1,2])); setActiveStep(3); }} className="flex-1 py-4 rounded-2xl font-black text-sm text-white transition-all hover:opacity-90 flex items-center justify-center gap-2" style={{ background: PURPLE }}>
                    Continue to Payment <ArrowRight size={16} />
                  </button>
                </div>
              </motion.div>
            )}

            {activeStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="w-full max-w-lg"
              >
                <div className="mb-8">
                  <h1 className="text-white font-black text-3xl mb-2">Payment</h1>
                  <p className="text-white/40 text-sm">Transfer to the bank account below, then upload your receipt</p>
                </div>

                <div className="rounded-2xl p-6 mb-6" style={{ background: "rgba(147,51,234,0.06)", border: "1px solid rgba(147,51,234,0.12)" }}>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-white/40 text-sm">Amount to pay</span>
                    <span className="text-white font-black text-2xl">₦{pkg === "platinum" ? "9,000" : "14,500"}</span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-2 px-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)" }}>
                      <span className="text-white/40 text-sm">Bank</span>
                      <span className="text-white font-medium text-sm">Opay</span>
                    </div>
                    <div className="flex items-center justify-between py-2 px-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)" }}>
                      <span className="text-white/40 text-sm">Account Number</span>
                      <span className="text-white font-medium text-sm font-mono">8134513137</span>
                    </div>
                    <div className="flex items-center justify-between py-2 px-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)" }}>
                      <span className="text-white/40 text-sm">Account Name</span>
                      <span className="text-white font-medium text-sm">Velora Fee</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setActiveStep(2)} className="px-6 py-4 rounded-2xl font-bold text-sm text-white/50 transition-all hover:text-white/70" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    Back
                  </button>
                  <button onClick={() => { setCompleted(new Set([1,2,3])); setActiveStep(4); }} className="flex-1 py-4 rounded-2xl font-black text-sm text-white transition-all hover:opacity-90 flex items-center justify-center gap-2" style={{ background: PURPLE }}>
                    I've Paid — Upload Receipt <ArrowRight size={16} />
                  </button>
                </div>
              </motion.div>
            )}

            {activeStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="w-full max-w-lg text-center"
              >
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: "rgba(147,51,234,0.1)", border: "1px solid rgba(147,51,234,0.2)" }}>
                  <Check size={28} style={{ color: PURPLE }} />
                </div>
                <h1 className="text-white font-black text-3xl mb-2">Upload Your Receipt</h1>
                <p className="text-white/40 text-sm mb-8">Take a screenshot of your transfer confirmation and upload it here. We'll activate your account within minutes.</p>

                <div className="rounded-2xl border-2 border-dashed p-12 mb-6" style={{ borderColor: "rgba(147,51,234,0.2)", background: "rgba(147,51,234,0.02)" }}>
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3" style={{ background: "rgba(147,51,234,0.1)" }}>
                    <ArrowRight size={20} style={{ color: PURPLE, transform: "rotate(-90deg)" }} />
                  </div>
                  <p className="text-white/50 text-sm font-medium">Drop receipt here or click to upload</p>
                  <p className="text-white/25 text-xs mt-1">JPG, PNG, or PDF</p>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setActiveStep(3)} className="px-6 py-4 rounded-2xl font-bold text-sm text-white/50 transition-all hover:text-white/70" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    Back
                  </button>
                  <button className="flex-1 py-4 rounded-2xl font-black text-sm text-white transition-all hover:opacity-90" style={{ background: PURPLE }}>
                    Submit Receipt
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
