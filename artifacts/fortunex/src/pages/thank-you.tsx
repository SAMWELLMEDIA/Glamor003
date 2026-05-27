import { useEffect, useState } from "react";
import { CheckCircle, LayoutDashboard, Users, Copy, Check, Star, Gift, MessageCircle } from "lucide-react";

const GOLD = "#C9A227";

export default function ThankYou() {
  const [name, setName] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [userKey, setUserKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setName(p.get("name"));
    setReference(p.get("reference"));
    setUserKey(p.get("key"));
  }, []);

  const copyKey = () => {
    if (!userKey) return;
    navigator.clipboard.writeText(userKey).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden"
      style={{ background: "linear-gradient(160deg, #0C0900 0%, #110d02 60%, #0C0900 100%)" }}
    >
      {/* Ambient glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[600px] h-[300px] pointer-events-none"
        style={{ background: "radial-gradient(ellipse at center, rgba(201,162,39,0.08) 0%, transparent 70%)" }}
      />

      <div className="w-full max-w-lg relative">

        {/* Success badge */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div
              className="w-24 h-24 rounded-full flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, rgba(201,162,39,0.18), rgba(201,162,39,0.06))",
                border: "2px solid rgba(201,162,39,0.35)",
                boxShadow: "0 0 40px rgba(201,162,39,0.2)",
              }}
            >
              <CheckCircle size={44} style={{ color: GOLD }} strokeWidth={2} />
            </div>
            {/* Pulse ring */}
            <div
              className="absolute inset-0 rounded-full animate-ping"
              style={{ background: "rgba(201,162,39,0.08)", animationDuration: "2.5s" }}
            />
          </div>
        </div>

        {/* Main card */}
        <div
          className="rounded-3xl p-8 mb-5"
          style={{
            background: "rgba(255,255,255,0.025)",
            border: "1px solid rgba(255,255,255,0.07)",
            backdropFilter: "blur(12px)",
          }}
        >
          {/* Heading */}
          <div className="text-center mb-7">
            <h1 className="text-3xl font-black text-white mb-3 leading-tight">
              Registration Successful! 🎉
            </h1>
            <p className="text-white/55 text-sm leading-relaxed">
              Your payment has been confirmed and your Glamour account is now active.
              {name && (
                <> Welcome aboard, <span className="font-bold" style={{ color: GOLD }}>{name}</span>!</>
              )}
            </p>
          </div>

          {/* Divider */}
          <div className="h-px bg-white/[0.06] mb-6" />

          {/* Welcome Bonus Banner */}
          <div
            className="rounded-2xl p-5 mb-5"
            style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)" }}
          >
            <div className="flex items-start gap-3">
              <Gift size={18} style={{ color: "#86efac", flexShrink: 0, marginTop: 2 }} />
              <div>
                <p className="text-sm font-bold text-green-300 mb-1">Welcome Bonus Applied!</p>
                <p className="text-xs text-white/60 leading-relaxed">
                  Your account has been credited with the welcome bonus. Check your dashboard earnings section to see the full details.
                </p>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div
            className="rounded-2xl p-5 mb-6"
            style={{ background: "rgba(201,162,39,0.05)", border: "1px solid rgba(201,162,39,0.15)" }}
          >
            <div className="flex items-start gap-3 mb-4">
              <Star size={15} style={{ color: GOLD, flexShrink: 0, marginTop: 2 }} />
              <p className="text-sm text-white/65 leading-relaxed">
                You've successfully registered for the <span className="text-white font-semibold">Glamour Affiliate Platform</span>. 
                You now have lifetime access to all 6 income streams — remote work, content rewards, fitness tracking, language exchange, and more.
              </p>
            </div>

            {/* User key */}
            {userKey && (
              <div
                className="rounded-xl p-4 mb-3"
                style={{ background: "rgba(0,0,0,0.3)", border: "1px solid rgba(201,162,39,0.2)" }}
              >
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2">Your User Key</p>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono font-black text-base tracking-widest" style={{ color: GOLD }}>
                    {userKey}
                  </span>
                  <button
                    onClick={copyKey}
                    className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:scale-105 active:scale-95"
                    style={{
                      background: copied ? "rgba(34,197,94,0.15)" : "rgba(201,162,39,0.12)",
                      border: `1px solid ${copied ? "rgba(34,197,94,0.3)" : "rgba(201,162,39,0.25)"}`,
                    }}
                    title="Copy user key"
                  >
                    {copied
                      ? <Check size={13} style={{ color: "#86efac" }} />
                      : <Copy size={13} style={{ color: GOLD }} />}
                  </button>
                </div>
                <p className="text-[10px] text-white/25 mt-2">Also sent to your email — keep it safe</p>
              </div>
            )}

            {/* Payment reference */}
            {reference && (
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-white/30">Payment Reference</span>
                <span className="text-[11px] font-mono text-white/45">{reference}</span>
              </div>
            )}
          </div>

          {/* CTA buttons */}
          <div className="space-y-3">
            <a
              href="/dashboard"
              className="w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl font-bold text-[15px] transition-all hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98]"
              style={{
                background: `linear-gradient(135deg, ${GOLD}, #a87d1a)`,
                color: "#0C0900",
                boxShadow: `0 8px 25px rgba(201,162,39,0.3)`,
              }}
            >
              <LayoutDashboard size={18} />
              Go to Dashboard
            </a>

            <button
              onClick={() => window.dispatchEvent(new Event("openChatWidget"))}
              className="w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl font-bold text-[15px] transition-all hover:-translate-y-0.5 active:scale-[0.98]"
              style={{
                background: "rgba(201,162,39,0.1)",
                border: "1px solid rgba(201,162,39,0.3)",
                color: GOLD,
              }}
            >
              <MessageCircle size={18} />
              Chat with Support
            </button>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-white/20 px-4">
          A confirmation email has been sent to your registered address.{" "}
          <a href="/login" className="underline hover:text-white/40 transition-colors">Sign in</a> any time to access your account.
        </p>
      </div>
    </div>
  );
}
