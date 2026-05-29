import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Copy, Check, Upload, X, Ticket, ArrowLeft, Mail, Phone, User, ChevronRight } from "lucide-react";

const GOLD    = "#C9A227";
const BG      = "#0C0900";
const BASE    = (import.meta as any).env?.BASE_URL ?? "/";
const API_URL = `${BASE}api/coupons/order`;

const OPAY_DETAILS = [
  { label: "Bank",           value: "Opay"          },
  { label: "Account Number", value: "8134513137"    },
  { label: "Account Name",   value: "Samuel Dumkwu" },
];

type Step = "info" | "payment" | "done";

export default function CouponsPage() {
  const [, navigate] = useLocation();
  const [step,        setStep]        = useState<Step>("info");
  const [name,        setName]        = useState("");
  const [email,       setEmail]       = useState("");
  const [phone,       setPhone]       = useState("");
  const [receipt,     setReceipt]     = useState<string | null>(null);
  const [receiptName, setReceiptName] = useState("");
  const [errors,      setErrors]      = useState<Record<string, string>>({});
  const [submitting,  setSubmitting]  = useState(false);
  const [submitErr,   setSubmitErr]   = useState("");
  const [copied,      setCopied]      = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("glamour_user");
    if (raw) {
      try {
        const u = JSON.parse(raw);
        if (u.fullName) setName(u.fullName);
        if (u.email)    setEmail(u.email);
        if (u.phone)    setPhone(u.phone);
      } catch {}
    }
  }, []);

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) { setErrors(p => ({ ...p, receipt: "File too large (max 8 MB)" })); return; }
    setErrors(p => ({ ...p, receipt: "" }));
    setReceiptName(file.name);
    const reader = new FileReader();
    reader.onload = () => setReceipt(reader.result as string);
    reader.readAsDataURL(file);
  };

  const validateForm = () => {
    const e: Record<string, string> = {};
    if (!name.trim())  e.name  = "Your name is required";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Valid email required";
    if (!phone.trim()) e.phone = "Phone number is required";
    if (!receipt)      e.receipt = "Please upload your payment receipt";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setSubmitting(true); setSubmitErr("");
    try {
      const r = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: name.trim(), email: email.trim(), phone: phone.trim(), receiptUrl: receipt }),
      });
      const d = await r.json();
      if (!r.ok) { setSubmitErr(d.error || "Submission failed. Please try again."); return; }
      setStep("done");
    } catch { setSubmitErr("Network error. Please check your connection."); }
    finally { setSubmitting(false); }
  };

  const inputCls = "w-full px-4 py-3 rounded-2xl text-sm outline-none transition-colors bg-white/[0.04] border text-white placeholder-white/25";
  const inputStyle = (key: string) => ({ border: `1px solid ${errors[key] ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.09)"}` });

  return (
    <div className="min-h-screen text-white" style={{ background: BG, fontFamily: "Poppins, sans-serif" }}>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b" style={{ background: "rgba(12,9,0,0.96)", backdropFilter: "blur(20px)", borderColor: "rgba(201,162,39,0.1)" }}>
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center gap-3">
          <button onClick={() => navigate("/dashboard")} className="flex items-center gap-1.5 text-xs font-semibold transition-colors" style={{ color: "rgba(255,255,255,0.4)" }}
            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.8)"}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.4)"}>
            <ArrowLeft size={14} /> Back to Dashboard
          </button>
          <div className="flex-1" />
          <div className="w-7 h-7 rounded-lg overflow-hidden">
            <img src={`${BASE}logo.jpeg`} alt="Glamour" className="w-full h-full object-cover" />
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-8 space-y-5">

        {/* ── Hero ── */}
        <div className="text-center pb-2">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "rgba(201,162,39,0.1)", border: "1px solid rgba(201,162,39,0.25)" }}>
            <Ticket size={28} style={{ color: GOLD }} />
          </div>
          <h1 className="text-2xl font-black text-white mb-2">Buy a Referral Coupon Code</h1>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>
            Share your coupon with a new member during registration. They get a discount — you earn a referral bonus.
          </p>
        </div>

        {/* ── Done State ── */}
        {step === "done" && (
          <div className="space-y-5">
            <div className="rounded-3xl p-8 text-center relative overflow-hidden"
              style={{ background: "linear-gradient(135deg, rgba(20,40,10,0.95), rgba(10,30,5,0.95))", border: "2px solid rgba(74,222,128,0.4)" }}>
              <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(circle at top right, rgba(74,222,128,0.08), transparent 70%)" }} />
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "rgba(74,222,128,0.15)", border: "1px solid rgba(74,222,128,0.3)" }}>
                  <Check size={26} style={{ color: "#4ade80" }} />
                </div>
                <h2 className="text-xl font-black mb-2" style={{ color: "#4ade80" }}>Order Received!</h2>
                <p className="text-sm mb-6" style={{ color: "rgba(255,255,255,0.5)" }}>
                  Your payment receipt has been submitted. Once confirmed, your coupon code will be sent to <span className="font-bold text-white">{email}</span>.
                </p>
                <button onClick={() => navigate("/dashboard")}
                  className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl font-black text-sm transition-all hover:opacity-90"
                  style={{ background: `linear-gradient(135deg, ${GOLD}, #b8911f)`, color: BG }}>
                  Back to Dashboard <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        )}

        {step !== "done" && (
          <>
            {/* ── Step pills ── */}
            <div className="flex items-center gap-2 justify-center">
              {(["info", "payment"] as Step[]).map((s, i) => (
                <div key={s} className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black"
                      style={{ background: step === s ? GOLD : (step === "payment" && s === "info") ? "rgba(201,162,39,0.3)" : "rgba(255,255,255,0.08)", color: step === s ? BG : "rgba(255,255,255,0.5)" }}>
                      {step === "payment" && s === "info" ? <Check size={9} /> : i + 1}
                    </div>
                    <span className="text-[11px] font-semibold" style={{ color: step === s ? GOLD : "rgba(255,255,255,0.35)" }}>
                      {s === "info" ? "Your Details" : "Upload Receipt"}
                    </span>
                  </div>
                  {i < 1 && <ChevronRight size={10} style={{ color: "rgba(255,255,255,0.2)" }} />}
                </div>
              ))}
            </div>

            {/* ══════════ STEP 1 — INFO ══════════ */}
            {step === "info" && (
              <div className="space-y-4">
                {/* Payment account */}
                <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(20,14,0,0.8)", border: "1px solid rgba(201,162,39,0.2)" }}>
                  <div className="px-5 py-3 border-b flex items-center gap-2" style={{ borderColor: "rgba(201,162,39,0.12)", background: "rgba(201,162,39,0.05)" }}>
                    <span className="text-xs font-black" style={{ color: GOLD }}>Step 1 — Make Your Payment</span>
                  </div>
                  <div className="p-5 space-y-3">
                    <p className="text-xs" style={{ color: "rgba(255,255,255,0.45)" }}>Transfer your coupon payment to the account below, then continue to upload your receipt.</p>
                    {OPAY_DETAILS.map(({ label, value }) => (
                      <div key={label} className="flex items-center justify-between rounded-xl px-4 py-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-widest mb-0.5" style={{ color: "rgba(255,255,255,0.3)" }}>{label}</p>
                          <p className="text-sm font-black" style={{ color: label === "Account Number" ? GOLD : "rgba(255,255,255,0.85)", fontFamily: label === "Account Number" ? "Courier New, monospace" : undefined, letterSpacing: label === "Account Number" ? 2 : undefined }}>{value}</p>
                        </div>
                        <button onClick={() => copy(value, label)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all hover:scale-105"
                          style={{ background: copied === label ? "rgba(34,197,94,0.12)" : "rgba(201,162,39,0.08)", color: copied === label ? "#86efac" : GOLD, border: `1px solid ${copied === label ? "rgba(34,197,94,0.25)" : "rgba(201,162,39,0.2)"}` }}>
                          {copied === label ? <Check size={11} /> : <Copy size={11} />}
                          {copied === label ? "Copied" : "Copy"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Personal details form */}
                <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(20,14,0,0.8)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <div className="px-5 py-3 border-b" style={{ borderColor: "rgba(255,255,255,0.05)", background: "rgba(255,255,255,0.02)" }}>
                    <span className="text-xs font-black text-white">Step 2 — Your Details</span>
                  </div>
                  <div className="p-5 space-y-3">
                    {[
                      { key: "name",  label: "Full Name",     icon: User,  value: name,  setter: setName,  placeholder: "Your full name",     type: "text"  },
                      { key: "email", label: "Email Address",  icon: Mail,  value: email, setter: setEmail, placeholder: "your@email.com",     type: "email" },
                      { key: "phone", label: "Phone Number",   icon: Phone, value: phone, setter: setPhone, placeholder: "+234 xxx xxxx xxxx", type: "tel"   },
                    ].map(({ key, label, icon: Icon, value, setter, placeholder, type }) => (
                      <div key={key}>
                        <label className="block text-xs font-bold mb-1.5" style={{ color: "rgba(255,255,255,0.5)" }}>
                          {label} <span style={{ color: GOLD }}>*</span>
                        </label>
                        <div className="relative">
                          <Icon size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "rgba(255,255,255,0.25)" }} />
                          <input type={type} value={value} onChange={e => setter(e.target.value)} placeholder={placeholder}
                            className={inputCls} style={{ ...inputStyle(key), paddingLeft: 36 }} />
                        </div>
                        {errors[key] && <p className="text-[11px] mt-1" style={{ color: "#f87171" }}>{errors[key]}</p>}
                      </div>
                    ))}
                  </div>
                </div>

                <button onClick={() => {
                  const e: Record<string, string> = {};
                  if (!name.trim())  e.name  = "Your name is required";
                  if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Valid email required";
                  if (!phone.trim()) e.phone = "Phone number is required";
                  setErrors(e);
                  if (!Object.keys(e).length) setStep("payment");
                }}
                  className="w-full py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-[0.98]"
                  style={{ background: `linear-gradient(135deg, ${GOLD}, #b8911f)`, color: BG, boxShadow: "0 8px 24px rgba(201,162,39,0.25)" }}>
                  Continue to Upload Receipt <ChevronRight size={16} />
                </button>
              </div>
            )}

            {/* ══════════ STEP 2 — PAYMENT RECEIPT ══════════ */}
            {step === "payment" && (
              <div className="space-y-4">
                <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(20,14,0,0.8)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <div className="px-5 py-3 border-b" style={{ borderColor: "rgba(255,255,255,0.05)", background: "rgba(255,255,255,0.02)" }}>
                    <span className="text-xs font-black text-white">Upload Payment Receipt</span>
                  </div>
                  <div className="p-5 space-y-4">
                    <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
                      Upload a screenshot or photo of your transfer receipt. We'll confirm payment and deliver your coupon code by email.
                    </p>

                    <input ref={fileRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={handleFile} />

                    {receipt ? (
                      <div className="rounded-2xl p-4 flex items-center gap-3" style={{ background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.25)" }}>
                        <Check size={16} style={{ color: "#4ade80", flexShrink: 0 }} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold" style={{ color: "#4ade80" }}>Receipt uploaded</p>
                          <p className="text-xs truncate mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>{receiptName}</p>
                        </div>
                        <button onClick={() => { setReceipt(null); setReceiptName(""); if (fileRef.current) fileRef.current.value = ""; }}
                          className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-red-500/20" style={{ color: "rgba(255,255,255,0.4)" }}>
                          <X size={13} />
                        </button>
                      </div>
                    ) : (
                      <button onClick={() => fileRef.current?.click()}
                        className="w-full py-10 rounded-2xl border-2 border-dashed flex flex-col items-center gap-2 transition-colors hover:border-gold/40"
                        style={{ borderColor: errors.receipt ? "rgba(239,68,68,0.4)" : "rgba(201,162,39,0.2)", background: "rgba(201,162,39,0.02)" }}>
                        <Upload size={24} style={{ color: GOLD }} />
                        <p className="text-sm font-bold" style={{ color: GOLD }}>Tap to upload receipt</p>
                        <p className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>JPG, PNG, or PDF — max 8 MB</p>
                      </button>
                    )}
                    {errors.receipt && <p className="text-[11px]" style={{ color: "#f87171" }}>{errors.receipt}</p>}

                    {submitErr && (
                      <div className="rounded-xl px-4 py-3 text-xs" style={{ background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171" }}>
                        {submitErr}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep("info")}
                    className="flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition-all hover:opacity-80"
                    style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.08)" }}>
                    <ArrowLeft size={14} /> Back
                  </button>
                  <button onClick={handleSubmit} disabled={submitting}
                    className="flex-1 py-3 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
                    style={{ background: `linear-gradient(135deg, ${GOLD}, #b8911f)`, color: BG, boxShadow: "0 8px 24px rgba(201,162,39,0.2)" }}>
                    {submitting ? (
                      <span className="w-4 h-4 border-2 rounded-full animate-spin" style={{ borderColor: `${BG}30`, borderTopColor: BG }} />
                    ) : (
                      <><Ticket size={15} /> Submit Order</>
                    )}
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        <p className="text-center text-xs pb-4" style={{ color: "rgba(255,255,255,0.15)" }}>
          © 2025 Glamour Platform · All rights reserved
        </p>
      </div>

      <style>{`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;900&display=swap'); * { font-family: 'Poppins', sans-serif; }`}</style>
    </div>
  );
}
