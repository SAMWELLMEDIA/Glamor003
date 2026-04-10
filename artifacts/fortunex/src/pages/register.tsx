import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowLeft, User, Mail, Phone, MapPin, Eye, EyeOff, CheckCircle, Loader2 } from "lucide-react";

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
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData & { form: string }>>({});
  const [step, setStep] = useState<"form" | "payment" | "success">("form");
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const e: typeof errors = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required";
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = "Valid email is required";
    if (!form.phone.trim() || form.phone.replace(/\D/g, "").length < 10) e.phone = "Valid phone number is required";
    if (!form.state) e.state = "Please select your state";
    if (form.password.length < 6) e.password = "Password must be at least 6 characters";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
    if (!form.agreedToTerms) e.form = "You must agree to the terms to continue";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setStep("payment");
    }, 1200);
  };

  const handlePayment = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setStep("success");
    }, 2000);
  };

  const inputClass = (field: keyof typeof errors) =>
    `w-full bg-white/5 border rounded-xl px-4 py-3 text-white text-sm placeholder-white/30 outline-none transition-all focus:border-yellow-500/70 focus:bg-white/8 ${
      errors[field] ? "border-red-500/60" : "border-white/10"
    }`;

  return (
    <div className="min-h-screen bg-[#0D0A04] text-white font-sans flex flex-col">
      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-black/40 backdrop-blur-md border-b border-white/10 px-5 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-white/70 hover:text-white transition-colors text-sm">
          <ArrowLeft size={18} />
          Back to Home
        </Link>
        <span className="text-xl font-bold" style={{ color: GOLD }}>Glamour</span>
        <div className="w-24" />
      </header>

      <div className="flex-1 flex items-center justify-center px-5 py-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          {step === "form" && (
            <>
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold" style={{ color: GOLD }}>Create Your Account</h1>
                <p className="text-white/50 mt-2 text-sm">Join Glamour and start earning today</p>
              </div>

              <div
                className="rounded-2xl p-8 border border-white/10"
                style={{ background: "rgba(255,255,255,0.04)" }}
              >
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Full Name */}
                  <div>
                    <label className="block text-xs font-medium text-white/60 mb-1.5">Full Name</label>
                    <div className="relative">
                      <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                      <input
                        type="text"
                        placeholder="John Doe"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        className={`${inputClass("fullName")} pl-10`}
                        data-testid="input-fullname"
                      />
                    </div>
                    {errors.fullName && <p className="text-red-400 text-xs mt-1">{errors.fullName}</p>}
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-xs font-medium text-white/60 mb-1.5">Email Address</label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                      <input
                        type="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className={`${inputClass("email")} pl-10`}
                        data-testid="input-email"
                      />
                    </div>
                    {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-xs font-medium text-white/60 mb-1.5">Phone Number</label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                      <input
                        type="tel"
                        placeholder="08012345678"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className={`${inputClass("phone")} pl-10`}
                        data-testid="input-phone"
                      />
                    </div>
                    {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
                  </div>

                  {/* State */}
                  <div>
                    <label className="block text-xs font-medium text-white/60 mb-1.5">State of Residence</label>
                    <div className="relative">
                      <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 z-10" />
                      <select
                        value={form.state}
                        onChange={(e) => setForm({ ...form, state: e.target.value })}
                        className={`${inputClass("state")} pl-10 appearance-none`}
                        data-testid="select-state"
                        style={{ background: "rgba(255,255,255,0.05)" }}
                      >
                        <option value="" className="bg-[#0D0A04]">Select your state</option>
                        {nigerianStates.map((s) => (
                          <option key={s} value={s} className="bg-[#0D0A04]">{s}</option>
                        ))}
                      </select>
                    </div>
                    {errors.state && <p className="text-red-400 text-xs mt-1">{errors.state}</p>}
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-xs font-medium text-white/60 mb-1.5">Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Min. 6 characters"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        className={`${inputClass("password")} pr-10`}
                        data-testid="input-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className="block text-xs font-medium text-white/60 mb-1.5">Confirm Password</label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Re-enter your password"
                        value={form.confirmPassword}
                        onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                        className={`${inputClass("confirmPassword")} pr-10`}
                        data-testid="input-confirm-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                      >
                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword}</p>}
                  </div>

                  {/* Terms */}
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.agreedToTerms}
                      onChange={(e) => setForm({ ...form, agreedToTerms: e.target.checked })}
                      className="mt-0.5 accent-yellow-500"
                      data-testid="checkbox-terms"
                    />
                    <span className="text-xs text-white/50 leading-relaxed">
                      I agree to Glamour's Terms of Service and understand this is a one-time fee of ₦14,000 for platform access.
                    </span>
                  </label>
                  {errors.form && <p className="text-red-400 text-xs">{errors.form}</p>}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3.5 rounded-xl font-bold text-base transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                    style={{ backgroundColor: GOLD, color: "#0D0A04" }}
                    data-testid="button-submit"
                  >
                    {isLoading ? <Loader2 size={18} className="animate-spin" /> : "Continue to Payment"}
                  </button>
                </form>
              </div>
            </>
          )}

          {step === "payment" && (
            <>
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold" style={{ color: GOLD }}>Complete Payment</h1>
                <p className="text-white/50 mt-2 text-sm">One-time fee for lifetime Premium Access</p>
              </div>

              <div
                className="rounded-2xl p-8 border border-white/10 text-center"
                style={{ background: "rgba(255,255,255,0.04)" }}
              >
                <p className="text-white/60 text-sm mb-2">Registering as</p>
                <p className="font-bold text-white text-base mb-6">{form.fullName} &bull; {form.email}</p>

                <div className="rounded-xl border border-yellow-500/30 p-6 mb-6" style={{ background: "rgba(201,162,39,0.05)" }}>
                  <p className="text-white/50 text-xs uppercase tracking-wider mb-1">Amount to Pay</p>
                  <p className="text-5xl font-bold" style={{ color: GOLD }}>₦14,000</p>
                  <p className="text-white/40 text-xs mt-2">One-time • Lifetime Access • No Hidden Fees</p>
                </div>

                <ul className="text-left space-y-3 mb-7 text-sm text-white/70">
                  {["Full Platform Access", "GlamWorks, Glam Status, Glam Fitness", "SkillUp Mentorship", "24/7 Priority Support"].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <CheckCircle size={15} style={{ color: GOLD }} />
                      {item}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={handlePayment}
                  disabled={isLoading}
                  className="w-full py-4 rounded-xl font-bold text-base transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-60 mb-3"
                  style={{ backgroundColor: GOLD, color: "#0D0A04" }}
                  data-testid="button-pay"
                >
                  {isLoading ? <Loader2 size={18} className="animate-spin" /> : "Pay ₦14,000 via Flutterwave"}
                </button>

                <button
                  onClick={() => setStep("form")}
                  className="text-white/40 text-sm hover:text-white/70 transition-colors"
                >
                  Go back and edit details
                </button>
              </div>
            </>
          )}

          {step === "success" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
                style={{ backgroundColor: `${GOLD}20`, border: `2px solid ${GOLD}` }}
              >
                <CheckCircle size={40} style={{ color: GOLD }} />
              </div>
              <h2 className="text-3xl font-bold mb-3" style={{ color: GOLD }}>Welcome to Glamour!</h2>
              <p className="text-white/60 mb-2">Your registration is complete.</p>
              <p className="text-white/60 mb-8 text-sm">Check your email at <span className="text-white font-medium">{form.email}</span> for your login credentials and next steps.</p>

              <Link
                href="/"
                className="inline-block px-8 py-3 rounded-full font-bold text-base transition-all hover:-translate-y-0.5"
                style={{ backgroundColor: GOLD, color: "#0D0A04" }}
              >
                Back to Home
              </Link>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
