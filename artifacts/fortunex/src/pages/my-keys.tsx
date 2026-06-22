import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import {
  ArrowLeft, KeyRound, Check, Clock, ChevronRight, ArrowRight,
  RefreshCw, ShoppingBag, Plus,
} from "lucide-react";

const GOLD    = "#9333EA";
const BG      = "#08000F";
const BASE    = (import.meta as any).env?.BASE_URL ?? "/";
const API_URL = `${BASE}api/coupons/orders`;

interface Order {
  id: string;
  fullName: string;
  whatsapp: string;
  quantity: number;
  status: string;
  couponCode: string | null;
  createdAt: string;
  deliveredAt: string | null;
}

export default function MyKeysPage() {
  const [, navigate] = useLocation();
  const [whatsapp,     setWhatsapp]     = useState("");
  const [history,      setHistory]       = useState<Order[]>([]);
  const [loading,      setLoading]       = useState(false);
  const [error,        setError]         = useState("");
  const [hasSearched,  setHasSearched]   = useState(false);
  const [lastWa,      setLastWa]         = useState("");

  const fetchHistory = async () => {
    if (!whatsapp.trim()) return;
    setLoading(true); setError(""); setHasSearched(true); setLastWa(whatsapp.trim());
    try {
      const r = await fetch(`${API_URL}?whatsapp=${encodeURIComponent(whatsapp.trim())}`);
      const d = await r.json();
      if (!r.ok) { setError(d.error || "Failed to load history"); return; }
      setHistory(d.orders || []);
      /* Mark all delivered orders as seen so the bell clears */
      const orders = (d.orders || []) as Order[];
      const deliveredIds = orders.filter((o: any) => o.status === "delivered" && o.couponCode).map((o: any) => o.id);
      if (deliveredIds.length > 0) {
        const seenKey = "velokey_seen_ids";
        const existing = new Set(JSON.parse(sessionStorage.getItem(seenKey) || "[]"));
        deliveredIds.forEach((id: string) => existing.add(id));
        sessionStorage.setItem(seenKey, JSON.stringify([...existing]));
      }
    } catch { setError("Network error. Please try again."); }
    finally { setLoading(false); }
  };

  const pendingOrders = history.filter(o => o.status === "pending");
  const deliveredOrders = history.filter(o => o.status === "delivered");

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
          <h1 className="text-2xl font-black text-white mb-2">My Velora Keys</h1>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>
            Enter your WhatsApp number to see all your Velora Key orders and deliveries.
          </p>
        </div>

        {/* Search */}
        <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(12,4,28,0.8)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <div className="p-5 space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="tel"
                value={whatsapp}
                onChange={e => setWhatsapp(e.target.value)}
                placeholder="+234 xxx xxxx xxxx"
                className="flex-1 px-4 py-3 rounded-2xl text-sm outline-none transition-colors bg-white/[0.04] border text-white placeholder-white/25"
                style={{ border: "1px solid rgba(255,255,255,0.09)" }}
                onFocus={e => (e.currentTarget.style.borderColor = "rgba(147,51,234,0.4)")}
                onBlur={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)")}
                onKeyDown={e => { if (e.key === "Enter") fetchHistory(); }}
              />
              <button onClick={fetchHistory} disabled={loading}
                className="px-5 py-3 rounded-2xl font-black text-sm flex items-center gap-2 transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
                style={{ background: `linear-gradient(135deg, ${GOLD}, #b8911f)`, color: BG }}>
                {loading ? <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <ArrowRight size={15} />}
              </button>
            </div>
            <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.25)" }}>
              Use the same WhatsApp number you used when buying your Velora Keys.
            </p>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center gap-3 py-12 text-white/40">
            <RefreshCw size={18} className="animate-spin" /> Loading your history…
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-xl px-4 py-3 text-xs text-center" style={{ background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171" }}>
            {error}
          </div>
        )}

        {/* Empty state */}
        {hasSearched && !loading && !error && history.length === 0 && (
          <div className="text-center py-14" style={{ color: "rgba(255,255,255,0.2)" }}>
            <ShoppingBag size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">No orders found</p>
            <p className="text-xs mt-1 text-white/15">No Velora Key orders for {lastWa}</p>
            <button onClick={() => navigate("/coupons")}
              className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl font-black text-xs transition-all hover:opacity-90"
              style={{ background: `linear-gradient(135deg, ${GOLD}, #b8911f)`, color: BG }}>
              <Plus size={13} /> Buy Your First Velora Key
            </button>
          </div>
        )}

        {/* Results */}
        {hasSearched && !loading && !error && history.length > 0 && (
          <div className="space-y-5">

            {/* Summary */}
            <div className="rounded-2xl p-4 flex items-center justify-around" style={{ background: "rgba(147,51,234,0.05)", border: "1px solid rgba(147,51,234,0.15)" }}>
              <div className="text-center">
                <p className="text-xl font-black" style={{ color: GOLD }}>{history.length}</p>
                <p className="text-[9px] font-bold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.3)" }}>Orders</p>
              </div>
              <div className="w-px h-6" style={{ background: "rgba(255,255,255,0.08)" }} />
              <div className="text-center">
                <p className="text-xl font-black" style={{ color: "#4ade80" }}>{deliveredOrders.length}</p>
                <p className="text-[9px] font-bold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.3)" }}>Delivered</p>
              </div>
              <div className="w-px h-6" style={{ background: "rgba(255,255,255,0.08)" }} />
              <div className="text-center">
                <p className="text-xl font-black" style={{ color: "#fbbf24" }}>{pendingOrders.length}</p>
                <p className="text-[9px] font-bold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.3)" }}>Pending</p>
              </div>
            </div>

            {/* Pending orders */}
            {pendingOrders.length > 0 && (
              <div>
                <p className="text-[9px] font-black uppercase tracking-widest mb-3 px-1" style={{ color: "#fbbf24" }}>Pending Orders</p>
                <div className="space-y-3">
                  {pendingOrders.map(o => (
                    <div key={o.id} className="rounded-2xl overflow-hidden"
                      style={{ background: "#0f172a", border: "1px solid rgba(251,191,36,0.2)" }}>
                      <div className="px-5 py-3 border-b flex items-center justify-between" style={{ borderColor: "rgba(255,255,255,0.05)", background: "rgba(251,191,36,0.04)" }}>
                        <span className="text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest" style={{ background: "rgba(251,191,36,0.12)", color: "#fbbf24" }}>
                          {o.status}
                        </span>
                        <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.3)" }}>
                          {new Date(o.createdAt).toLocaleDateString("en-NG", { day:"numeric", month:"short", year:"numeric" })}
                        </span>
                      </div>
                      <div className="px-5 py-4">
                        <div className="flex items-center gap-3 mb-2">
                          <ShoppingBag size={14} style={{ color: GOLD, flexShrink: 0 }} />
                          <p className="text-sm font-bold text-white">{o.quantity} Velora Key{o.quantity > 1 ? "s" : ""}</p>
                        </div>
                        <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.35)" }}>
                          Waiting for admin confirmation. You will receive your key(s) on WhatsApp at <span style={{ color: GOLD }}>{o.whatsapp}</span>.
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Delivered orders */}
            {deliveredOrders.length > 0 && (
              <div>
                <p className="text-[9px] font-black uppercase tracking-widest mb-3 px-1" style={{ color: "#4ade80" }}>Delivered Keys</p>
                <div className="space-y-3">
                  {deliveredOrders.map(o => {
                    const codes = o.couponCode ? o.couponCode.split(", ").filter(Boolean) : [];
                    return (
                      <div key={o.id} className="rounded-2xl overflow-hidden"
                        style={{ background: "#0f172a", border: "1px solid rgba(74,222,128,0.2)" }}>
                        <div className="px-5 py-3 border-b flex items-center justify-between" style={{ borderColor: "rgba(255,255,255,0.05)", background: "rgba(74,222,128,0.04)" }}>
                          <span className="text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest" style={{ background: "rgba(74,222,128,0.12)", color: "#4ade80" }}>
                            <Check size={8} className="inline mr-1" /> DELIVERED
                          </span>
                          <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.3)" }}>
                            {o.deliveredAt ? new Date(o.deliveredAt).toLocaleDateString("en-NG", { day:"numeric", month:"short", year:"numeric" }) : ""}
                          </span>
                        </div>
                        <div className="px-5 py-4 space-y-3">
                          <div className="flex items-center gap-3">
                            <KeyRound size={14} style={{ color: GOLD, flexShrink: 0 }} />
                            <p className="text-sm font-bold text-white">{o.quantity} Velora Key{o.quantity > 1 ? "s" : ""}</p>
                          </div>

                          {/* Codes display — each key with copy */}
                          {codes.length > 0 && (
                            <div className="space-y-2">
                              {codes.map((code, idx) => (
                                <div key={idx} className="rounded-xl p-3 flex items-center justify-between"
                                  style={{ background: "rgba(147,51,234,0.06)", border: "1px solid rgba(147,51,234,0.2)" }}>
                                  <div>
                                    <p className="text-[9px] font-bold uppercase tracking-widest mb-1" style={{ color: "rgba(255,255,255,0.3)" }}>
                                      Key {idx + 1} of {codes.length}
                                    </p>
                                    <p className="text-lg font-black" style={{ color: GOLD, fontFamily: "Courier New, monospace", letterSpacing: 4 }}>
                                      {code}
                                    </p>
                                  </div>
                                  <button
                                    onClick={() => { navigator.clipboard.writeText(code); alert("Copied to clipboard!"); }}
                                    className="px-3 py-1.5 rounded-lg text-[10px] font-black transition-all hover:scale-105 active:scale-95 flex-shrink-0"
                                    style={{ background: "rgba(147,51,234,0.12)", color: GOLD, border: "1px solid rgba(147,51,234,0.3)" }}>
                                    Copy
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}

                          <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.3)" }}>
                            These were delivered to your WhatsApp ({o.whatsapp}). Keep them safe — share them with your referrals when they register.
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Re-buy button */}
        <button onClick={() => navigate("/coupons")}
          className="w-full py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-[0.98]"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(147,51,234,0.25)", color: GOLD }}>
          <ShoppingBag size={16} /> Buy More Velora Keys
        </button>

        <p className="text-center text-xs pb-4" style={{ color: "rgba(255,255,255,0.15)" }}>
          © 2025 Velora · All rights reserved
        </p>
      </div>

      <style>{`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;900&display=swap'); * { font-family: 'Poppins', sans-serif; }`}</style>
    </div>
  );
}
