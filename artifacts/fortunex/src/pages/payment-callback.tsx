import { useEffect, useState } from "react";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

const GOLD = "#C9A227";

export default function PaymentCallback() {
  const [status, setStatus] = useState<"loading" | "success" | "failed" | "pending">("loading");
  const [userKey, setUserKey] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reference = params.get("reference") || params.get("trxref");

    if (!reference) {
      setStatus("failed");
      return;
    }

    fetch(`${import.meta.env.BASE_URL}api/payments/verify/${encodeURIComponent(reference)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.status === "success" && data.activated) {
          setUserKey(data.userKey || null);
          setStatus("success");
          setTimeout(() => {
            window.location.href = "/dashboard";
          }, 4000);
        } else if (data.status === "success") {
          setStatus("success");
          setTimeout(() => { window.location.href = "/dashboard"; }, 4000);
        } else {
          setStatus("pending");
          setTimeout(() => { window.location.href = "/payment-pending"; }, 4000);
        }
      })
      .catch(() => setStatus("failed"));
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "#0C0900" }}>
      <div className="w-full max-w-sm text-center">
        {status === "loading" && (
          <>
            <Loader2 size={48} className="animate-spin mx-auto mb-6" style={{ color: GOLD }} />
            <h1 className="text-xl font-bold text-white mb-2">Verifying your payment…</h1>
            <p className="text-sm text-white/40">Please wait while we confirm your transaction.</p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: "rgba(201,162,39,0.12)" }}>
              <CheckCircle size={40} style={{ color: GOLD }} />
            </div>
            <h1 className="text-2xl font-black text-white mb-2">Payment Confirmed!</h1>
            <p className="text-sm text-white/50 mb-4">Your Glamour account is now active. Redirecting you to your dashboard…</p>
            {userKey && (
              <div className="rounded-2xl p-4 mb-4" style={{ background: "rgba(201,162,39,0.08)", border: "1px solid rgba(201,162,39,0.25)" }}>
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2">Your User Key</p>
                <p className="text-lg font-black tracking-widest font-mono" style={{ color: GOLD }}>{userKey}</p>
                <p className="text-xs text-white/30 mt-1">Also sent to your email — keep it safe</p>
              </div>
            )}
            <Loader2 size={16} className="animate-spin mx-auto" style={{ color: GOLD }} />
          </>
        )}

        {status === "pending" && (
          <>
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: "rgba(255,193,7,0.1)" }}>
              <Loader2 size={40} className="animate-spin" style={{ color: "#fbbf24" }} />
            </div>
            <h1 className="text-xl font-bold text-white mb-2">Payment Under Review</h1>
            <p className="text-sm text-white/40 mb-4">Your payment is being processed. We'll notify you once confirmed.</p>
            <p className="text-xs text-white/25">Redirecting…</p>
          </>
        )}

        {status === "failed" && (
          <>
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: "rgba(239,68,68,0.1)" }}>
              <XCircle size={40} style={{ color: "#f87171" }} />
            </div>
            <h1 className="text-xl font-bold text-white mb-2">Payment Not Confirmed</h1>
            <p className="text-sm text-white/40 mb-6">We couldn't verify your payment. If you paid, please wait a moment and check your dashboard.</p>
            <a
              href="/register"
              className="inline-block px-6 py-3 rounded-xl font-bold text-sm"
              style={{ background: GOLD, color: "#0C0900" }}
            >
              Try Again
            </a>
          </>
        )}
      </div>
    </div>
  );
}
