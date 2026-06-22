import { useState, useRef } from "react";
import { useLocation } from "wouter";
import {
  Copy, Check, Upload, X, ArrowLeft, ChevronRight, KeyRound,
  MessageCircle, User, Plus, Minus, Package,
} from "lucide-react";

const GOLD    = "#9333EA";
const BG      = "#08000F";
const BASE    = (import.meta as any).env?.BASE_URL ?? "/";
const API_URL = `${BASE}api/coupons/order`;
const PRICE   = 9000;

const OPAY_DETAILS = [
  { label: "Bank",           value: "Opay"          },
  { label: "Account Number", value: "8134513137"    },
  { label: "Account Name",   value: "Samuel Dumkwu" },
];

type Step = "info" | "receipt" | "done";

export default function CouponsPage() {
  const [, navigate] = useLocation();
  const [step,        setStep]        = useState<Step>("info");
  const [name,        setName]        = useState("");
  const [whatsapp,    setWhatsapp]    = useState("");
  const [quantity,    setQuantity]    = useState(1);
  const [receipt,     setReceipt]     = useState<string | null>(null);
  const [receiptName, setReceiptName] = useState("");
  const [errors,      setErrors]      = useState<Record<string, string>>({});
  const [submitting,  setSubmitting]  = useState(false);
  const [submitErr,   setSubmitErr]   = useState("");
  const [copied,      setCopied]      = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const total = quantity * PRICE;
  const totalFmt = `₦${total.toLocaleString("en-NG")}`;

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text).then(() => { setCopied(key); setTimeout(() => setCopied(null), 2000); });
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

  const validateInfo = () => {
    const e: Record<string, string> = {};
    if (!name.trim())     e.name     = "Your name is required";
    if (!whatsapp.trim()) e.whatsapp = "WhatsApp number is required";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async () => {
    if (!receipt) { setErrors(p => ({ ...p, receipt: "Please upload your payment receipt" })); return; }
    setSubmitting(true); setSubmitErr("");
    try {
      const r = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: name.trim(), whatsapp: whatsapp.trim(), quantity, receiptUrl: receipt }),
      });
      const d = await r.json();
      if (!r.ok) { setSubmitErr(d.error || "Submission failed. Please try again."); return; }
      setStep("done");
    } catch { setSubmitErr("Network error. Please check your connection."); }
    finally { setSubmitting(false); }
  };

  const inputCls = "w-full px-4 py-3 rounded-2xl text-sm outline-none transition-colors bg-white/[0.04] border text-white placeholder-white/25";

  return (
    <div className="min-h-screen text-white" style={{ background: BG, fontFamily: "Poppins, sans-serif" }}>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b" style={{ background: "rgba(8,0,15,0.96)", backdropFilter: "blur(20px)", borderColor: "rgba(147,51,234,0.1)" }}>
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center gap-3">
          <button onClick={() => navigate("/dashboard")} className="flex items-center gap-1.5 text-xs font-semibold transition-colors" style={{ color: "rgba(255,255,255,0.4)" }}
            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.8)"}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.4)"}>
            <ArrowLeft size={14} /> Back to Dashboard
          </button>
          <div className="flex-1" />
          <div className="w-7 h-7 rounded-lg overflow-hidden">
            <img src={`${BASE}logo.jpeg`} alt="Velora" className="w-full h-full object-cover" />
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-8 space-y-5">

        {/* Hero */}
        <div className="text-center pb-2">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "rgba(147,51,234,0.1)", border: "1px solid rgba(147,51,234,0.25)" }}>
            <KeyRound size={28} style={{ color: GOLD }} />
          </div>
          <h1 className="text-2xl font-black text-white mb-2">Buy Velora Keys</h1>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>
            Share your Velora Key with new members during registration. They get a discount — you earn a referral bonus.
          </p>
        </div>

        {/* ── Done ── */}
        {step === "done" && (
          <div className="rounded-3xl p-8 text-center relative overflow-hidden"
            style={{ background: "linear-gradient(135deg, rgba(20,40,10,0.95), rgba(10,30,5,0.95))", border: "2px solid rgba(74,222,128,0.4)" }}>
            <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(circle at top right, rgba(74,222,128,0.08), transparent 70%)" }} />
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "rgba(74,222,128,0.15)", border: "1px solid rgba(74,222,128,0.3)" }}>
                <Check size={26} style={{ color: "#4ade80" }} />
              </div>
              <h2 className="text-xl font-black mb-2" style={{ color: "#4ade80" }}>Order Received!</h2>
              <p className="text-sm mb-1" style={{ color: "rgba(255,255,255,0.5)" }}>
                Your payment receipt has been submitted. We'll deliver your <strong className="text-white">{quantity} Velora Key{quantity > 1 ? "s" : ""}</strong> to you on WhatsApp shortly.
              </p>
              <p className="text-xs mb-6" style={{ color: "rgba(255,255,255,0.3)" }}>WhatsApp: {whatsapp}</p>
              <button onClick={() => navigate("/dashboard")}
                className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl font-black text-sm transition-all hover:opacity-90"
                style={{ background: `linear-gradient(135deg, ${GOLD}, #b8911f)`, color: BG }}>
                Back to Dashboard <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}

        {step !== "done" && (
          <>
            {/* Step pills */}
            <div className="flex items-center gap-2 justify-center">
              {(["info", "receipt"] as Step[]).map((s, i) => (
                <div key={s} className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black"
                      style={{ background: step === s ? GOLD : (step === "receipt" && s === "info") ? "rgba(147,51,234,0.3)" : "rgba(255,255,255,0.08)", color: step === s ? BG : "rgba(255,255,255,0.5)" }}>
                      {step === "receipt" && s === "info" ? <Check size={9} /> : i + 1}
                    </div>
                    <span className="text-[11px] font-semibold" style={{ color: step === s ? GOLD : "rgba(255,255,255,0.35)" }}>
                      {s === "info" ? "Your Details" : "Upload Receipt"}
                    </span>
                  </div>
                  {i < 1 && <ChevronRight size={10} style={{ color: "rgba(255,255,255,0.2)" }} />}
                </div>
              ))}
            </div>

            {/* ══ STEP 1 — INFO ══ */}
            {step === "info" && (
              <div className="space-y-4">

                {/* Payment account */}
                <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(12,4,28,0.8)", border: "1px solid rgba(147,51,234,0.2)" }}>
                  <div className="px-5 py-3 border-b flex items-center gap-2" style={{ borderColor: "rgba(147,51,234,0.12)", background: "rgba(147,51,234,0.05)" }}>
                    <span className="text-xs font-black" style={{ color: GOLD }}>Step 1 — Make Your Payment</span>
                  </div>
                  <div className="p-5 space-y-3">

                    {/* Quantity + price picker */}
                    <div className="rounded-2xl p-4" style={{ background: "rgba(147,51,234,0.05)", border: "1px solid rgba(147,51,234,0.15)" }}>
                      <p className="text-[9px] font-bold uppercase tracking-widest mb-3" style={{ color: "rgba(255,255,255,0.3)" }}>How many Velora Keys?</p>
                      <div className="flex items-center gap-4">
                        <button onClick={() => setQuantity(q => Math.max(1, q - 1))}
                          className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                          style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }}>
                          <Minus size={14} />
                        </button>
                        <div className="flex-1 text-center">
                          <p className="text-3xl font-black" style={{ color: GOLD }}>{quantity}</p>
                          <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.35)" }}>key{quantity > 1 ? "s" : ""} × ₦14,000</p>
                        </div>
                        <button onClick={() => setQuantity(q => Math.min(20, q + 1))}
                          className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                          style={{ background: "rgba(147,51,234,0.12)", border: "1px solid rgba(147,51,234,0.25)", color: GOLD }}>
                          <Plus size={14} />
                        </button>
                      </div>
                      {/* Total */}
                      <div className="mt-3 pt-3 border-t flex items-center justify-between" style={{ borderColor: "rgba(255,255,255,0.07)" }}>
                        <span className="text-xs font-bold" style={{ color: "rgba(255,255,255,0.45)" }}>Total you are paying</span>
                        <span className="text-xl font-black" style={{ color: GOLD }}>{totalFmt}</span>
                      </div>
                    </div>

                    <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Transfer <strong style={{ color: GOLD }}>{totalFmt}</strong> to the account below, then continue.</p>

                    {OPAY_DETAILS.map(({ label, value }) => (
                      <div key={label} className="flex items-center justify-between rounded-xl px-4 py-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-widest mb-0.5" style={{ color: "rgba(255,255,255,0.3)" }}>{label}</p>
                          <p className="text-sm font-black" style={{ color: label === "Account Number" ? GOLD : "rgba(255,255,255,0.85)", fontFamily: label === "Account Number" ? "Courier New, monospace" : undefined, letterSpacing: label === "Account Number" ? 2 : undefined }}>{value}</p>
                        </div>
                        <button onClick={() => copy(value, label)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all hover:scale-105"
                          style={{ background: copied === label ? "rgba(34,197,94,0.12)" : "rgba(147,51,234,0.08)", color: copied === label ? "#86efac" : GOLD, border: `1px solid ${copied === label ? "rgba(34,197,94,0.25)" : "rgba(147,51,234,0.2)"}` }}>
                          {copied === label ? <Check size={11} /> : <Copy size={11} />}
                          {copied === label ? "Copied" : "Copy"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Personal details */}
                <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(12,4,28,0.8)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <div className="px-5 py-3 border-b" style={{ borderColor: "rgba(255,255,255,0.05)", background: "rgba(255,255,255,0.02)" }}>
                    <span className="text-xs font-black text-white">Step 2 — Your Details</span>
                  </div>
                  <div className="p-5 space-y-3">
                    <div>
                      <label className="block text-xs font-bold mb-1.5" style={{ color: "rgba(255,255,255,0.5)" }}>Full Name <span style={{ color: GOLD }}>*</span></label>
                      <div className="relative">
                        <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "rgba(255,255,255,0.25)" }} />
                        <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Your full name"
                          className={inputCls} style={{ border: `1px solid ${errors.name ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.09)"}`, paddingLeft: 36 }} />
                      </div>
                      {errors.name && <p className="text-[11px] mt-1" style={{ color: "#f87171" }}>{errors.name}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1.5" style={{ color: "rgba(255,255,255,0.5)" }}>WhatsApp Number <span style={{ color: GOLD }}>*</span></label>
                      <div className="relative">
                        <MessageCircle size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "rgba(255,255,255,0.25)" }} />
                        <input type="tel" value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="+234 xxx xxxx xxxx"
                          className={inputCls} style={{ border: `1px solid ${errors.whatsapp ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.09)"}`, paddingLeft: 36 }} />
                      </div>
                      {errors.whatsapp && <p className="text-[11px] mt-1" style={{ color: "#f87171" }}>{errors.whatsapp}</p>}
                      <p className="text-[11px] mt-1.5" style={{ color: "rgba(255,255,255,0.25)" }}>We'll deliver your Velora Key(s) to this WhatsApp number</p>
                    </div>
                  </div>
                </div>

                <button onClick={() => { if (validateInfo()) setStep("receipt"); }}
                  className="w-full py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-[0.98]"
                  style={{ background: `linear-gradient(135deg, ${GOLD}, #b8911f)`, color: BG, boxShadow: "0 8px 24px rgba(147,51,234,0.25)" }}>
                  Continue — Upload Receipt <ChevronRight size={16} />
                </button>
              </div>
            )}

            {/* ══ STEP 2 — RECEIPT ══ */}
            {step === "receipt" && (
              <div className="space-y-4">
                {/* Order summary */}
                <div className="rounded-2xl px-5 py-4 flex items-center justify-between" style={{ background: "rgba(147,51,234,0.06)", border: "1px solid rgba(147,51,234,0.2)" }}>
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest mb-1" style={{ color: "rgba(255,255,255,0.3)" }}>Your Order</p>
                    <p className="text-sm font-black text-white">{quantity} Velora Key{quantity > 1 ? "s" : ""}</p>
                  </div>
                  <p className="text-xl font-black" style={{ color: GOLD }}>{totalFmt}</p>
                </div>

                <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(12,4,28,0.8)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <div className="px-5 py-3 border-b" style={{ borderColor: "rgba(255,255,255,0.05)", background: "rgba(255,255,255,0.02)" }}>
                    <span className="text-xs font-black text-white">Upload Payment Receipt</span>
                  </div>
                  <div className="p-5 space-y-4">
                    <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
                      Upload a screenshot or photo of your Opay transfer receipt. We'll confirm and send your Velora Key(s) via WhatsApp.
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
                          className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-500/20 transition-colors flex-shrink-0"
                          style={{ color: "rgba(255,255,255,0.4)" }}>
                          <X size={13} />
                        </button>
                      </div>
                    ) : (
                      <button onClick={() => fileRef.current?.click()}
                        className="w-full py-10 rounded-2xl border-2 border-dashed flex flex-col items-center gap-2 transition-colors"
                        style={{ borderColor: errors.receipt ? "rgba(239,68,68,0.4)" : "rgba(147,51,234,0.2)", background: "rgba(147,51,234,0.02)" }}>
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
                    style={{ background: `linear-gradient(135deg, ${GOLD}, #b8911f)`, color: BG, boxShadow: "0 8px 24px rgba(147,51,234,0.2)" }}>
                    {submitting
                      ? <span className="w-4 h-4 border-2 rounded-full animate-spin" style={{ borderColor: `${BG}30`, borderTopColor: BG }} />
                      : <><KeyRound size={15} /> Submit Order</>}
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        <button onClick={() => navigate("/my-keys")}
          className="w-full py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all hover:opacity-80"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)" }}>
          <Package size={14} /> View My Velora Key History
        </button>

        <p className="text-center text-xs pb-4" style={{ color: "rgba(255,255,255,0.15)" }}>
          © 2025 Velora · All rights reserved
        </p>
      </div>

      <style>{`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;900&display=swap'); * { font-family: 'Poppins', sans-serif; }`}</style>
    </div>
  );
}
