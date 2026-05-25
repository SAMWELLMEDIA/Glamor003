import { useEffect, useState } from "react";
import { CheckCircle, LayoutDashboard, Users, Copy, Check, Star, Gift } from "lucide-react";

const GOLD = "#C9A227";
const WA_LINK = "https://chat.whatsapp.com/EMkDJlMyBuVAvOgnU37AGN";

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

            <a
              href={WA_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl font-bold text-[15px] transition-all hover:-translate-y-0.5 active:scale-[0.98]"
              style={{
                background: "rgba(37,211,102,0.1)",
                border: "1px solid rgba(37,211,102,0.3)",
                color: "#4ade80",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Join Community
            </a>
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
