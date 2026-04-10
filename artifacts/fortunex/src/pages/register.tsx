import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import {
  ArrowLeft, User, Mail, Phone, MapPin, Eye, EyeOff,
  CheckCircle, Loader2, ArrowRight, Lock,
} from "lucide-react";

const GOLD = "#C9A227";

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  state: string;
  password: string;
  confirmPassword: string;
  agreedToTerms: boolean;
}

const nigerianStates = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT (Abuja)", "Gombe",
  "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos",
  "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers",
  "Sokoto", "Taraba", "Yobe", "Zamfara",
];

const benefits = [
  "6 active income streams",
  "GlamWorks remote job matching",
  "SkillUp mentorship program",
  "Lifetime access — no renewals",
];

export default function Register() {
  const [form, setForm] = useState<FormData>({
    fullName: "",
    email: "",
    phone: "",
    state: "",
    password: "",
    confirmPassword: "",
    agreedToTerms: false,
  });
  const [showPw, setShowPw] = useState(false);
  const [showCpw, setShowCpw] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData | "submit", string>>>({});
  const [step, setStep] = useState<"form" | "payment" | "success">("form");
  const [loading, setLoading] = useState(false);

  const set = (k: keyof FormData, v: string | boolean) =>
    setForm((p) => ({ ...p, [k]: v }));

  const validate = () => {
    const e: typeof errors = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required";
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email address";
    if (!form.phone || form.phone.replace(/\D/g, "").length < 10) e.phone = "Enter a valid phone number";
    if (!form.state) e.state = "Please select your state";
    if (form.password.length < 6) e.password = "Password must be at least 6 characters";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
    if (!form.agreedToTerms) e.submit = "Please agree to the terms to continue";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep("payment"); }, 1000);
  };

  const handlePay = () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep("success"); }, 1800);
  };

  const field = (k: keyof typeof errors) =>
    `w-full bg-white/[0.04] border rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 outline-none transition-all
     focus:border-[${GOLD}]/60 focus:bg-white/[0.07] ${
       errors[k] ? "border-red-500/50" : "border-white/[0.08]"
     }`;

  return (
    <div className="min-h-screen bg-[#0C0900] text-white font-sans flex flex-col">

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#0C0900]/90 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm">
            <ArrowLeft size={15} />
            <span>Back</span>
          </Link>
          <div className="flex items-center gap-2">
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-black"
              style={{ background: GOLD, color: "#0C0900" }}
            >G</span>
            <span className="font-semibold text-sm text-white">Glamour</span>
          </div>
          <div className="w-16" />
        </div>
      </header>

      {/* Progress steps */}
      {step !== "success" && (
        <div className="border-b border-white/[0.05]" style={{ background: "rgba(255,255,255,0.015)" }}>
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-0">
            {["Your Details", "Payment"].map((label, i) => {
              const done = (step === "form" && i < 0) || (step === "payment" && i === 0);
              const active = (step === "form" && i === 0) || (step === "payment" && i === 1);
              return (
                <div key={i} className="flex items-center gap-0 flex-1 last:flex-none">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0"
                      style={{
                        background: done || active ? GOLD : "rgba(255,255,255,0.08)",
                        color: done || active ? "#0C0900" : "rgba(255,255,255,0.3)",
                      }}
                    >
                      {done ? <CheckCircle size={12} /> : i + 1}
                    </div>
                    <span
                      className="text-xs font-medium hidden sm:block"
                      style={{ color: active ? "#fff" : done ? GOLD : "rgba(255,255,255,0.3)" }}
                    >
                      {label}
                    </span>
                  </div>
                  {i < 1 && (
                    <div
                      className="flex-1 h-px mx-4"
                      style={{ background: done ? GOLD : "rgba(255,255,255,0.06)" }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex items-start justify-center px-5 py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-5 gap-10 items-start">

          {/* ── Left panel (benefits sidebar) ── */}
          {step !== "success" && (
            <div className="hidden lg:block lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                {/* Image */}
                <div
                  className="relative rounded-2xl overflow-hidden border border-white/[0.07] mb-6"
                  style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}
                >
                  <img
                    src="/main.jpg"
                    alt="Glamour"
                    className="w-full object-cover opacity-80"
                    style={{ mixBlendMode: "luminosity" }}
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to top, #0C0900 15%, rgba(12,9,0,0.5) 50%, transparent 100%)",
                    }}
                  />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <p className="text-2xl font-black text-white leading-tight">
                      Start Earning <span style={{ color: GOLD }}>Today.</span>
                    </p>
                  </div>
                </div>

                {/* What you get */}
                <div
                  className="rounded-2xl p-6 border border-white/[0.06]"
                  style={{ background: "rgba(255,255,255,0.025)" }}
                >
                  <h4 className="text-xs font-semibold uppercase tracking-widest text-white/30 mb-5">
                    What's Included
                  </h4>
                  <ul className="space-y-4">
                    {benefits.map((b, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm text-white/65">
                        <span
                          className="w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center"
                          style={{ background: "rgba(201,162,39,0.15)" }}
                        >
                          <CheckCircle size={11} style={{ color: GOLD }} />
                        </span>
                        {b}
                      </li>
                    ))}
                  </ul>

                  <div
                    className="mt-6 pt-5 border-t flex items-center justify-between"
                    style={{ borderColor: "rgba(255,255,255,0.06)" }}
                  >
                    <span className="text-xs text-white/30">One-time fee</span>
                    <span className="font-black text-xl" style={{ color: GOLD }}>₦14,000</span>
                  </div>
                </div>
              </motion.div>
            </div>
          )}

          {/* ── Right panel (form / payment / success) ── */}
          <div className={step === "success" ? "lg:col-span-5" : "lg:col-span-3"}>
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >

              {/* ── STEP 1: FORM ── */}
              {step === "form" && (
                <>
                  <div className="mb-8">
                    <h1 className="text-2xl font-black text-white mb-1.5">Create your account</h1>
                    <p className="text-sm text-white/40">Fill in your details to get started.</p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Full name */}
                    <div>
                      <label className="text-xs font-semibold text-white/40 mb-1.5 block uppercase tracking-wider">Full Name</label>
                      <div className="relative">
                        <User size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                        <input
                          type="text"
                          placeholder="e.g. Chiamaka Obi"
                          value={form.fullName}
                          onChange={(e) => set("fullName", e.target.value)}
                          className={`${field("fullName")} pl-10`}
                          autoComplete="name"
                        />
                      </div>
                      {errors.fullName && <p className="text-red-400 text-xs mt-1">{errors.fullName}</p>}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="text-xs font-semibold text-white/40 mb-1.5 block uppercase tracking-wider">Email Address</label>
                      <div className="relative">
                        <Mail size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                        <input
                          type="email"
                          placeholder="you@example.com"
                          value={form.email}
                          onChange={(e) => set("email", e.target.value)}
                          className={`${field("email")} pl-10`}
                          autoComplete="email"
                        />
                      </div>
                      {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                    </div>

                    {/* Phone + State — 2 columns */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="text-xs font-semibold text-white/40 mb-1.5 block uppercase tracking-wider">Phone Number</label>
                        <div className="relative">
                          <Phone size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                          <input
                            type="tel"
                            placeholder="08012345678"
                            value={form.phone}
                            onChange={(e) => set("phone", e.target.value)}
                            className={`${field("phone")} pl-10`}
                            autoComplete="tel"
                          />
                        </div>
                        {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-white/40 mb-1.5 block uppercase tracking-wider">State</label>
                        <div className="relative">
                          <MapPin size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 z-10" />
                          <select
                            value={form.state}
                            onChange={(e) => set("state", e.target.value)}
                            className={`${field("state")} pl-10 appearance-none`}
                            style={{ background: "rgba(255,255,255,0.04)" }}
                          >
                            <option value="" className="bg-[#0C0900]">Select state</option>
                            {nigerianStates.map((s) => (
                              <option key={s} value={s} className="bg-[#0C0900]">{s}</option>
                            ))}
                          </select>
                        </div>
                        {errors.state && <p className="text-red-400 text-xs mt-1">{errors.state}</p>}
                      </div>
                    </div>

                    {/* Password */}
                    <div>
                      <label className="text-xs font-semibold text-white/40 mb-1.5 block uppercase tracking-wider">Password</label>
                      <div className="relative">
                        <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                        <input
                          type={showPw ? "text" : "password"}
                          placeholder="Minimum 6 characters"
                          value={form.password}
                          onChange={(e) => set("password", e.target.value)}
                          className={`${field("password")} pl-10 pr-11`}
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPw(!showPw)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 transition-colors"
                        >
                          {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                      {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
                    </div>

                    {/* Confirm password */}
                    <div>
                      <label className="text-xs font-semibold text-white/40 mb-1.5 block uppercase tracking-wider">Confirm Password</label>
                      <div className="relative">
                        <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                        <input
                          type={showCpw ? "text" : "password"}
                          placeholder="Re-enter your password"
                          value={form.confirmPassword}
                          onChange={(e) => set("confirmPassword", e.target.value)}
                          className={`${field("confirmPassword")} pl-10 pr-11`}
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCpw(!showCpw)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 transition-colors"
                        >
                          {showCpw ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                      {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword}</p>}
                    </div>

                    {/* Terms */}
                    <label className="flex items-start gap-3 cursor-pointer group">
                      <div className="relative mt-0.5 flex-shrink-0">
                        <input
                          type="checkbox"
                          checked={form.agreedToTerms}
                          onChange={(e) => set("agreedToTerms", e.target.checked)}
                          className="sr-only"
                        />
                        <div
                          className="w-4 h-4 rounded border flex items-center justify-center transition-all"
                          style={{
                            borderColor: form.agreedToTerms ? GOLD : "rgba(255,255,255,0.15)",
                            background: form.agreedToTerms ? GOLD : "transparent",
                          }}
                        >
                          {form.agreedToTerms && <CheckCircle size={10} style={{ color: "#0C0900" }} />}
                        </div>
                      </div>
                      <span className="text-xs text-white/40 leading-relaxed">
                        I understand that ₦14,000 is a one-time fee for lifetime access to the Glamour platform and I agree to the Terms of Service.
                      </span>
                    </label>
                    {errors.submit && <p className="text-red-400 text-xs">{errors.submit}</p>}

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-gold w-full py-3.5 text-[15px] font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{ borderRadius: "12px" }}
                    >
                      {loading ? <Loader2 size={17} className="animate-spin" /> : <>Continue <ArrowRight size={15} /></>}
                    </button>
                  </form>
                </>
              )}

              {/* ── STEP 2: PAYMENT ── */}
              {step === "payment" && (
                <>
                  <div className="mb-8">
                    <h1 className="text-2xl font-black text-white mb-1.5">Complete your payment</h1>
                    <p className="text-sm text-white/40">
                      You're one step away from full platform access.
                    </p>
                  </div>

                  {/* Account summary */}
                  <div
                    className="rounded-2xl p-5 mb-6 border border-white/[0.07]"
                    style={{ background: "rgba(255,255,255,0.03)" }}
                  >
                    <p className="text-xs text-white/30 mb-3 uppercase tracking-wider font-semibold">Registering As</p>
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-black flex-shrink-0"
                        style={{ background: "rgba(201,162,39,0.15)", color: GOLD }}
                      >
                        {form.fullName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-white text-sm">{form.fullName}</p>
                        <p className="text-xs text-white/40">{form.email} · {form.state}</p>
                      </div>
                    </div>
                  </div>

                  {/* Amount */}
                  <div
                    className="rounded-2xl p-7 mb-6 text-center border"
                    style={{
                      borderColor: "rgba(201,162,39,0.25)",
                      background: "linear-gradient(135deg, rgba(201,162,39,0.07), rgba(255,255,255,0.02))",
                    }}
                  >
                    <p className="text-xs text-white/35 uppercase tracking-widest mb-3">Amount Due</p>
                    <div className="flex items-center justify-center gap-1 mb-2">
                      <span className="text-2xl font-bold mt-2" style={{ color: GOLD }}>₦</span>
                      <span className="text-6xl font-black text-white">14,000</span>
                    </div>
                    <p className="text-xs text-white/25">One-time · Lifetime access · No hidden charges</p>
                  </div>

                  {/* Included */}
                  <ul className="grid grid-cols-2 gap-3 mb-7">
                    {benefits.map((b, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs text-white/55">
                        <CheckCircle size={12} style={{ color: GOLD }} />
                        {b}
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={handlePay}
                    disabled={loading}
                    className="btn-gold w-full py-4 text-[15px] font-bold flex items-center justify-center gap-2 mb-3 disabled:opacity-50"
                    style={{ borderRadius: "12px" }}
                  >
                    {loading
                      ? <Loader2 size={17} className="animate-spin" />
                      : <>Pay ₦14,000 via Flutterwave <ArrowRight size={15} /></>}
                  </button>

                  <p className="text-center text-xs text-white/25 mb-4">
                    Secured by Flutterwave · Bank transfer &amp; card accepted
                  </p>

                  <button
                    onClick={() => setStep("form")}
                    className="w-full text-center text-xs text-white/30 hover:text-white/60 transition-colors"
                  >
                    ← Edit your details
                  </button>
                </>
              )}

              {/* ── STEP 3: SUCCESS ── */}
              {step === "success" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center text-center py-8 max-w-lg mx-auto"
                >
                  {/* Icon */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 180, delay: 0.15 }}
                    className="w-20 h-20 rounded-full flex items-center justify-center mb-7"
                    style={{
                      background: "rgba(201,162,39,0.1)",
                      border: `2px solid ${GOLD}`,
                      boxShadow: `0 0 40px rgba(201,162,39,0.2)`,
                    }}
                  >
                    <CheckCircle size={38} style={{ color: GOLD }} />
                  </motion.div>

                  <h2 className="text-3xl font-black text-white mb-3">Welcome to Glamour!</h2>
                  <p className="text-white/50 text-sm leading-relaxed mb-2 max-w-xs">
                    Your registration is complete and your Premium Access has been activated.
                  </p>
                  <p className="text-white/35 text-xs mb-10">
                    A confirmation has been sent to{" "}
                    <span className="text-white/60 font-medium">{form.email}</span>
                  </p>

                  <div
                    className="w-full rounded-2xl p-6 border border-white/[0.07] mb-8 text-left"
                    style={{ background: "rgba(255,255,255,0.025)" }}
                  >
                    <p className="text-xs text-white/30 uppercase tracking-wider font-semibold mb-4">Next Steps</p>
                    <ul className="space-y-3">
                      {[
                        "Check your email for login credentials",
                        "Download the Glamour app and log in",
                        "Complete your profile to unlock all streams",
                        "Start your first task and earn today",
                      ].map((s, i) => (
                        <li key={i} className="flex items-center gap-3 text-sm text-white/60">
                          <span
                            className="w-5 h-5 rounded-full flex-shrink-0 text-[10px] font-bold flex items-center justify-center"
                            style={{ background: "rgba(201,162,39,0.15)", color: GOLD }}
                          >
                            {i + 1}
                          </span>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href="/"
                    className="btn-gold inline-flex items-center gap-2 px-8 py-3.5 text-sm"
                    style={{ borderRadius: "12px" }}
                  >
                    Back to Home
                    <ArrowRight size={14} />
                  </Link>
                </motion.div>
              )}

            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
