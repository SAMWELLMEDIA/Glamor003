import { useState, useEffect, useCallback } from "react";
import {
  Users, Mail, CheckCircle, Clock, Globe, Search, X, LogOut, RefreshCw,
  Send, Trash2, ChevronDown, ChevronLeft, ChevronRight, BarChart3, Filter, AlertCircle, Eye, EyeOff,
  FileImage, ThumbsUp, ThumbsDown, Bell, Phone, Info,
  ClipboardList, Check, Wallet, TrendingUp, KeyRound, MessageCircle,
  Rocket, ExternalLink, Save, Link, Ticket, Package, ShieldCheck, Monitor, Smartphone, MapPin, Crown,
  Import,
} from "lucide-react";

const GOLD = "#9333EA";
const API  = `${import.meta.env.BASE_URL}api/admin`;

interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  countryCode: string;
  currency: string;
  amount: number;
  package: string;
  paymentStatus: "Pending" | "Paid";
  userKey: string | null;
  receiptUrl: string | null;
  receiptNote: string | null;
  senderName: string | null;
  receiptSubmittedAt: string | null;
  verificationStatus: string | null;
  createdAt: string;
}

interface Stats { total: number; paid: number; pending: number; today: number; }

const TEMPLATES = [
  { id: "welcome",       label: "Welcome Email"                   },
  { id: "reminder",      label: "Payment Reminder"                },
  { id: "motivation",    label: "Motivation Email"                },
  { id: "international", label: "Intl. Payments Restored"         },
  { id: "new-month",     label: "Happy New Month 🎉"              },
  { id: "custom",        label: "Custom Email"                    },
];

/* ── helpers ── */
const uname = (email: string) => email.split("@")[0];
const fmt   = (d: string)     => new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true });
/* A user "has a deposit to review" if they uploaded a receipt and haven't been accepted yet */
const needsReview = (u: User) =>
  !!u.receiptUrl && u.verificationStatus !== "accepted" && u.paymentStatus !== "Paid";

/* ── clipboard helper ── */
function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key); setTimeout(() => setCopied(null), 2000);
    });
  };
  return { copied, copy };
}

/* ── Login ── */
function LoginScreen({ onLogin }: { onLogin: (s: string) => void }) {
  const [secret,  setSecret]  = useState("");
  const [show,    setShow]    = useState(false);
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError("");
    try {
      const r = await fetch(`${API}/users?secret=${encodeURIComponent(secret)}`);
      if (r.status === 401) setError("Invalid admin secret."); else onLogin(secret);
    } catch { setError("Connection failed."); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "#020617" }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: GOLD }}>
            <BarChart3 size={26} color="#020617" />
          </div>
          <h1 className="text-2xl font-black text-white">Admin Dashboard</h1>
          <p className="text-sm text-white/40 mt-1">Velora</p>
        </div>
        <form onSubmit={handle} className="space-y-4">
          <div className="relative">
            <input type={show ? "text" : "password"} placeholder="Enter admin secret key"
              value={secret} onChange={(e) => setSecret(e.target.value)} autoFocus
              className="w-full border rounded-xl px-4 py-3 pr-11 text-white text-sm placeholder-white/20 outline-none"
              style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }} />
            <button type="button" onClick={() => setShow(!show)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70">
              {show ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
          {error && (
            <div className="flex items-center gap-2 text-red-400 text-xs rounded-lg px-3 py-2"
              style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
              <AlertCircle size={13} /> {error}
            </div>
          )}
          <button type="submit" disabled={loading || !secret}
            className="w-full py-3 font-bold text-sm rounded-xl disabled:opacity-40"
            style={{ background: GOLD, color: "#020617" }}>
            {loading ? "Verifying…" : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

const BATCH_SIZE = 200;

/* ── Email Composer modal ── */
function EmailComposer({ secret, onClose }: { secret: string; onClose: () => void }) {
  const [target,     setTarget]     = useState<"all"|"pending"|"paid">("all");
  const [country,    setCountry]    = useState(""); // "" = all countries
  const [batchIdx,   setBatchIdx]   = useState(0);
  const [counts,     setCounts]     = useState<{ all: number; pending: number; paid: number; countries: string[] } | null>(null);
  const [template,   setTemplate]   = useState("welcome");
  const [subject,    setSubject]    = useState("");
  const [customHtml, setCustomHtml] = useState("");
  const [sending,    setSending]    = useState(false);
  const [result,     setResult]     = useState<{ sent: number; failed: number; total: number; byProvider?: Record<string, number> } | null>(null);

  const fetchCounts = useCallback(() => {
    const url = country
      ? `${API}/email/counts?country=${encodeURIComponent(country)}`
      : `${API}/email/counts`;
    fetch(url, { headers: { "x-admin-secret": secret } })
      .then((r) => r.json())
      .then((d) => setCounts(d))
      .catch(() => {});
  }, [secret, country]);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts]);

  const totalForTarget = counts ? counts[target] : 0;
  const numBatches = Math.ceil(totalForTarget / BATCH_SIZE);

  const batches = Array.from({ length: numBatches }, (_, i) => {
    const from = i * BATCH_SIZE + 1;
    const to   = Math.min((i + 1) * BATCH_SIZE, totalForTarget);
    const label = i === 0
      ? `Latest ${to - from + 1} · signups #1–${to}`
      : `Next ${to - from + 1} · signups #${from}–${to}`;
    return { idx: i, label, offset: i * BATCH_SIZE, count: to - from + 1 };
  });

  const activeBatch = batches[batchIdx] ?? batches[0];

  const send = async () => {
    if (!activeBatch) return;
    setSending(true); setResult(null);
    try {
      const body: Record<string, string | number> = {
        target,
        offset: activeBatch.offset,
        limit:  BATCH_SIZE,
      };
      if (country) body.country = country;
      if (template === "custom") { body.subject = subject; body.html = customHtml; }
      else { body.template = template; body.subject = subject || "Message from Velora"; }
      const r = await fetch(`${API}/email/send`, {
        method: "POST", headers: { "Content-Type": "application/json", "x-admin-secret": secret },
        body: JSON.stringify(body),
      });
      const d = await r.json();
      setResult({ sent: d.sent, failed: d.failed, total: d.total, byProvider: d.byProvider });
    } catch { setResult({ sent: 0, failed: -1, total: 0 }); }
    finally { setSending(false); }
  };

  const inp = "w-full border rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 outline-none";
  const inpStyle = { background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.08)" };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-white/[0.08] overflow-hidden max-h-[90vh] overflow-y-auto" style={{ background: "#0f172a" }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]" style={{ background: "#0b1220" }}>
          <div className="flex items-center gap-2"><Mail size={18} style={{ color: GOLD }} /><h2 className="font-bold text-white">Send Email Campaign</h2></div>
          <button onClick={onClose} className="text-white/30 hover:text-white"><X size={18} /></button>
        </div>
        <div className="p-6 space-y-4">

          {/* Country filter */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-2 block">
              Filter by Country
            </label>
            <select
              value={country}
              onChange={(e) => { setCountry(e.target.value); setBatchIdx(0); }}
              className={inp}
              style={inpStyle}
            >
              <option value="" style={{ background: "#0f172a" }}>All Countries</option>
              {(counts?.countries ?? []).map((c) => (
                <option key={c} value={c} style={{ background: "#0f172a" }}>{c}</option>
              ))}
            </select>
            {country && (
              <p className="text-[10px] text-white/30 mt-1.5">
                Showing only <strong className="text-white/50">{country}</strong>
              </p>
            )}
          </div>

          {/* Status filter */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-2 block">
              Filter by Status
            </label>
            <div className="flex gap-2">
              {(["all","pending","paid"] as const).map((t) => (
                <button key={t} onClick={() => { setTarget(t); setBatchIdx(0); }}
                  className="flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider"
                  style={{ background: target===t ? GOLD : "rgba(255,255,255,0.05)", color: target===t ? "#020617" : "rgba(255,255,255,0.5)", border: target===t ? "none" : "1px solid rgba(255,255,255,0.08)" }}>
                  {t === "all" ? `All${counts ? ` (${counts.all})` : ""}` : t === "pending" ? `Pending${counts ? ` (${counts.pending})` : ""}` : `Paid${counts ? ` (${counts.paid})` : ""}`}
                </button>
              ))}
            </div>
          </div>

          {/* Batch selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/35">
                Batch (200/day limit)
              </label>
              {counts && (
                <span className="text-[10px] text-white/30">{totalForTarget} total · {numBatches} batch{numBatches !== 1 ? "es" : ""}</span>
              )}
            </div>
            {batches.length === 0 ? (
              <div className="text-xs text-white/30 py-2">No users in this group</div>
            ) : (
              <div className="flex flex-col gap-2">
                {batches.map((b) => (
                  <button key={b.idx} onClick={() => setBatchIdx(b.idx)}
                    className="w-full text-left px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between transition-all"
                    style={{
                      background: batchIdx === b.idx ? "rgba(147,51,234,0.12)" : "rgba(255,255,255,0.03)",
                      border: `1px solid ${batchIdx === b.idx ? "rgba(147,51,234,0.35)" : "rgba(255,255,255,0.07)"}`,
                      color: batchIdx === b.idx ? GOLD : "rgba(255,255,255,0.6)",
                    }}>
                    <span>{b.label}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{ background: batchIdx === b.idx ? "rgba(147,51,234,0.2)" : "rgba(255,255,255,0.06)" }}>
                      {b.count} emails
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Template */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-2 block">Template</label>
            <select value={template} onChange={(e) => setTemplate(e.target.value)} className={inp} style={inpStyle}>
              {TEMPLATES.map((t) => <option key={t.id} value={t.id} style={{ background: "#0f172a" }}>{t.label}</option>)}
            </select>
          </div>

          {/* Subject */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-2 block">Subject</label>
            <input type="text" placeholder="Email subject (optional)" value={subject} onChange={(e) => setSubject(e.target.value)} className={inp} style={inpStyle} />
          </div>

          {template === "custom" && (
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-2 block">HTML Body</label>
              <textarea value={customHtml} onChange={(e) => setCustomHtml(e.target.value)} rows={5} className={`${inp} resize-none font-mono`} style={inpStyle} />
            </div>
          )}

          {result && (
            <div className="rounded-xl px-4 py-3 text-sm space-y-2" style={{
              background: result.failed===-1 ? "rgba(239,68,68,0.1)" : "rgba(34,197,94,0.1)",
              border: `1px solid ${result.failed===-1 ? "rgba(239,68,68,0.3)" : "rgba(34,197,94,0.3)"}`,
              color:  result.failed===-1 ? "#f87171" : "#86efac",
            }}>
              {result.failed===-1
                ? "Send failed. Check your connection."
                : (
                  <>
                    <p>Sent <strong>{result.sent}</strong> of <strong>{result.total}</strong> email(s). {result.failed > 0 && <span>{result.failed} failed.</span>}</p>
                    {result.byProvider && Object.entries(result.byProvider).filter(([,v]) => v > 0).length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-1">
                        {Object.entries(result.byProvider).filter(([,v]) => v > 0).map(([provider, count]) => (
                          <span key={provider} className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md"
                            style={{ background: "rgba(255,255,255,0.08)", color: GOLD }}>
                            {provider === "resend" ? "Resend" : provider === "brevo" ? "Brevo" : "MailerSend"} · {count}
                          </span>
                        ))}
                      </div>
                    )}
                  </>
                )}
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="flex-1 py-3 rounded-xl text-sm font-bold border text-white/50 hover:text-white" style={{ borderColor: "rgba(255,255,255,0.08)" }}>Cancel</button>
            <button onClick={send} disabled={sending || batches.length === 0 || (template==="custom" && !customHtml)}
              className="flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-40"
              style={{ background: GOLD, color: "#020617" }}>
              {sending
                ? <RefreshCw size={14} className="animate-spin" />
                : <><Send size={14} /> Send {activeBatch ? `(${activeBatch.count})` : ""}</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Receipt Viewer modal ── */
function ReceiptModal({ user, onClose, onAccept, onReject, reviewingId }: {
  user: User; onClose: () => void;
  onAccept: () => void; onReject: () => void;
  reviewingId: string | null;
}) {
  const busy = reviewingId === user.id;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl overflow-hidden border border-white/[0.12] shadow-2xl max-h-[90vh] overflow-y-auto"
        style={{ background: "#0f172a" }} onClick={(e) => e.stopPropagation()}>
        {/* header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08]" style={{ background: "#0b1220" }}>
          <div>
            <h3 className="font-bold text-white">Payment Receipt</h3>
            <p className="text-[10px] text-white/40 mt-0.5">{user.fullName} · {user.email}</p>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white transition-colors"><X size={18} /></button>
        </div>

        {/* receipt image */}
        <div className="p-5">
          {user.receiptUrl === "image" || user.receiptUrl?.startsWith("data:image") ? (
            <img src={user.receiptUrl === "image" ? undefined : user.receiptUrl} alt="Receipt"
              className="w-full rounded-xl object-contain max-h-72 border border-white/[0.06]"
              style={{ background: "rgba(0,0,0,0.4)" }} />
          ) : user.receiptUrl === "pdf" || user.receiptUrl?.startsWith("data:application/pdf") ? (
            <a href={user.receiptUrl === "pdf" ? "#" : user.receiptUrl} target="_blank" rel="noreferrer"
              className="flex flex-col items-center gap-3 py-10 rounded-xl border border-dashed border-white/[0.12] hover:border-white/[0.25] transition-colors text-white/50 hover:text-white/70">
              <FileImage size={40} />
              <span className="text-sm font-medium">PDF Receipt — click to open</span>
            </a>
          ) : (
            <div className="flex flex-col items-center gap-3 py-10 text-white/30">
              <FileImage size={40} />
              <p className="text-sm">No receipt file</p>
            </div>
          )}

          {/* sender name */}
          {user.senderName && (
            <div className="mt-4 p-3 rounded-xl border border-white/[0.07]" style={{ background: "rgba(96,165,250,0.04)" }}>
              <p className="text-[10px] uppercase tracking-widest text-white/30 mb-1">Sender Name</p>
              <p className="text-sm text-white/80 font-semibold">{user.senderName}</p>
              <p className="text-[10px] text-white/25 mt-1">Name on the bank transfer receipt</p>
            </div>
          )}

          {/* note */}
          {user.receiptNote && (
            <div className="mt-4 p-3 rounded-xl border border-white/[0.07]" style={{ background: "rgba(255,255,255,0.03)" }}>
              <p className="text-[10px] uppercase tracking-widest text-white/30 mb-1">User Note</p>
              <p className="text-sm text-white/70 italic">"{user.receiptNote}"</p>
            </div>
          )}

          {/* info strip */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              { label: "Amount",  value: `${user.currency} ${user.amount.toLocaleString()}` },
              { label: "Country", value: user.country },
              { label: "Phone",   value: user.phone   },
            ].map((r) => (
              <div key={r.label} className="rounded-xl p-3 border border-white/[0.06]" style={{ background: "rgba(255,255,255,0.025)" }}>
                <p className="text-[9px] uppercase tracking-widest text-white/30 mb-1">{r.label}</p>
                <p className="text-xs text-white/75 font-semibold truncate">{r.value}</p>
              </div>
            ))}
          </div>

          {/* download receipt */}
          {user.receiptUrl && (
            <div className="mt-4">
              <a
                href={user.receiptUrl}
                download={`receipt-${user.fullName.replace(/\s+/g, "_")}-${user.country}.png`}
                className="w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 border border-white/[0.1] text-white/50 hover:text-white/80 hover:border-white/20 transition-all"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Download / Save Receipt
              </a>
            </div>
          )}

          {/* actions */}
          {user.paymentStatus !== "Paid" && (
            <div className="flex gap-3 mt-5">
              <button onClick={onReject} disabled={busy}
                className="flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 disabled:opacity-40 transition-all">
                {busy ? <RefreshCw size={14} className="animate-spin" /> : <ThumbsDown size={14} />}
                Reject
              </button>
              <button onClick={onAccept} disabled={busy}
                className="flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-40 transition-all"
                style={{ background: "#22c55e", color: "#fff" }}>
                {busy ? <RefreshCw size={14} className="animate-spin" /> : <ThumbsUp size={14} />}
                Accept & Activate
              </button>
            </div>
          )}
          {user.paymentStatus === "Paid" && (
            <div className="mt-4 rounded-xl p-3 text-sm text-center font-semibold"
              style={{ background: "rgba(34,197,94,0.1)", color: "#86efac", border: "1px solid rgba(34,197,94,0.2)" }}>
              <CheckCircle size={14} className="inline mr-2" />This deposit has already been approved.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── User Detail modal ── */
function UserDetailModal({ user, onClose, onDelete, onStatusToggle, onOpenReceipt, onReview, updatingId, deletingId, reviewingId }: {
  user: User; onClose: () => void;
  onDelete: (id: string) => void;
  onStatusToggle: (u: User) => void;
  onOpenReceipt: (u: User) => void;
  onReview: (u: User, a: "accept"|"reject") => void;
  updatingId: string|null; deletingId: string|null; reviewingId: string|null;
}) {
  const { copied, copy } = useCopy();
  const hasDeposit = needsReview(user);

  const infoRows = [
    { l: "Full Name",   v: user.fullName },
    { l: "Username",    v: `@${uname(user.email)}` },
    { l: "Email",       v: user.email },
    { l: "Phone",       v: user.phone },
    { l: "Country",     v: user.country },
    { l: "Currency",    v: user.currency },
    { l: "Amount Due",  v: `${user.currency} ${user.amount.toLocaleString()}` },
    { l: "Package",     v: user.package },
    { l: "Status",      v: user.paymentStatus },
    { l: "User Key",    v: user.userKey || "Not yet assigned", gold: !!user.userKey },
    { l: "Registered",  v: fmt(user.createdAt) },
    ...(user.receiptSubmittedAt ? [{ l: "Receipt Sent", v: fmt(user.receiptSubmittedAt) }] : []),
  ];

  const fullText = `Name: ${user.fullName}\nUsername: @${uname(user.email)}\nEmail: ${user.email}\nPhone: ${user.phone}\nCountry: ${user.country}\nAmount: ${user.currency} ${user.amount.toLocaleString()}\nStatus: ${user.paymentStatus}\nUser Key: ${user.userKey||"N/A"}\nRegistered: ${fmt(user.createdAt)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl overflow-hidden border border-white/[0.1] max-h-[90vh] overflow-y-auto shadow-2xl"
        style={{ background: "#0f172a" }} onClick={(e) => e.stopPropagation()}>
        {/* header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08]" style={{ background: "#0b1220" }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-black"
              style={{ background: "rgba(147,51,234,0.15)", color: GOLD }}>
              {user.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-white">{user.fullName}</p>
              <p className="text-[10px] text-white/35">@{uname(user.email)}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white"><X size={18} /></button>
        </div>

        {/* badges */}
        <div className="px-5 py-3 flex flex-wrap gap-2 border-b border-white/[0.06]">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
            style={{
              background: user.paymentStatus==="Paid" ? "rgba(34,197,94,0.12)" : "rgba(234,179,8,0.12)",
              color:      user.paymentStatus==="Paid" ? "#86efac" : "#fde047",
              border:     `1px solid ${user.paymentStatus==="Paid" ? "rgba(34,197,94,0.25)" : "rgba(234,179,8,0.25)"}`,
            }}>
            {user.paymentStatus==="Paid" ? <CheckCircle size={10} /> : <Clock size={10} />}
            {user.paymentStatus}
          </span>
          {hasDeposit && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
              style={{ background: "rgba(96,165,250,0.12)", color: "#93c5fd", border: "1px solid rgba(96,165,250,0.25)" }}>
              <FileImage size={10} /> Receipt Pending Review
            </span>
          )}
          {user.verificationStatus==="rejected" && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
              style={{ background: "rgba(239,68,68,0.1)", color: "#f87171", border: "1px solid rgba(239,68,68,0.2)" }}>
              Rejected
            </span>
          )}
        </div>

        <div className="p-5 space-y-5">
          {/* info table */}
          <div className="rounded-xl overflow-hidden border border-white/[0.07]">
            {infoRows.map((r, i) => (
              <div key={r.l} className="flex items-center justify-between px-4 py-2.5"
                style={{ background: i%2===0 ? "rgba(255,255,255,0.02)" : "transparent", borderBottom: i<infoRows.length-1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
                <span className="text-[10px] text-white/35 w-28 flex-shrink-0">{r.l}</span>
                <span className="text-xs font-medium text-right break-all" style={{ color: (r as any).gold ? GOLD : "rgba(255,255,255,0.8)" }}>{r.v}</span>
              </div>
            ))}
          </div>

          {/* copy buttons */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/25 mb-2">Quick Copy</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { k: "phone", label: "Phone",       icon: Phone,         text: user.phone },
                { k: "email", label: "Email",        icon: Mail,          text: user.email },
                { k: "all",   label: "Full Details", icon: ClipboardList, text: fullText   },
              ].map(({ k, label, icon: Icon, text }) => (
                <button key={k} onClick={() => copy(text, k)}
                  className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl text-xs font-semibold transition-all hover:scale-105 active:scale-95"
                  style={{
                    background: copied===k ? "rgba(34,197,94,0.12)" : "rgba(255,255,255,0.04)",
                    border:     `1px solid ${copied===k ? "rgba(34,197,94,0.3)" : "rgba(255,255,255,0.08)"}`,
                    color:      copied===k ? "#86efac" : "rgba(255,255,255,0.55)",
                  }}>
                  {copied===k ? <Check size={14} /> : <Icon size={14} />}
                  {copied===k ? "Copied!" : label}
                </button>
              ))}
            </div>
          </div>

          {/* deposit review */}
          {(hasDeposit || user.receiptUrl) && (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/25 mb-2">Deposit / Receipt</p>
              <div className="rounded-xl border border-blue-500/20 p-4" style={{ background: "rgba(96,165,250,0.05)" }}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileImage size={15} className="text-blue-400" />
                    <span className="text-sm text-white/70 font-medium">
                      {user.receiptSubmittedAt ? `Submitted ${fmt(user.receiptSubmittedAt)}` : "Receipt on file"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => onOpenReceipt(user)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:scale-105"
                      style={{ background: "rgba(96,165,250,0.15)", color: "#93c5fd", border: "1px solid rgba(96,165,250,0.3)" }}>
                      View Receipt
                    </button>
                    {user.receiptUrl && (
                      <button
                        onClick={() => onOpenReceipt(user)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:scale-105 flex items-center gap-1"
                        style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.1)" }}
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        View to Save
                      </button>
                    )}
                  </div>
                </div>
                {user.senderName && (
                  <div className="rounded-lg p-2.5 mb-3 border border-white/[0.06]" style={{ background: "rgba(96,165,250,0.04)" }}>
                    <p className="text-[9px] text-white/30 uppercase tracking-widest mb-0.5">Sender Name</p>
                    <p className="text-sm font-semibold text-white/80">{user.senderName}</p>
                  </div>
                )}
                {user.receiptNote && (
                  <p className="text-xs text-white/50 italic mb-3">"{user.receiptNote}"</p>
                )}
                {user.paymentStatus !== "Paid" && (
                  <div className="flex gap-2">
                    <button onClick={() => onReview(user, "reject")} disabled={reviewingId===user.id}
                      className="flex-1 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 border border-red-500/30 text-red-400 hover:bg-red-500/10 disabled:opacity-40">
                      {reviewingId===user.id ? <RefreshCw size={11} className="animate-spin" /> : <ThumbsDown size={11} />} Reject
                    </button>
                    <button onClick={() => onReview(user, "accept")} disabled={reviewingId===user.id}
                      className="flex-1 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-40"
                      style={{ background: "#22c55e", color: "#fff" }}>
                      {reviewingId===user.id ? <RefreshCw size={11} className="animate-spin" /> : <ThumbsUp size={11} />} Accept & Activate
                    </button>
                  </div>
                )}
                {user.paymentStatus === "Paid" && (
                  <p className="text-xs text-green-400 flex items-center gap-1.5"><CheckCircle size={12} /> Already approved</p>
                )}
              </div>
            </div>
          )}

          {/* footer */}
          <div className="flex gap-2 pt-1">
            <button onClick={() => onStatusToggle(user)} disabled={updatingId===user.id}
              className="flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all disabled:opacity-40"
              style={{ background: "rgba(147,51,234,0.1)", color: GOLD, border: "1px solid rgba(147,51,234,0.2)" }}>
              {updatingId===user.id && <RefreshCw size={11} className="animate-spin" />}
              Toggle Status
            </button>
            <button onClick={() => { if (confirm(`DELETE USER\n\nName: ${user.fullName}\nEmail: ${user.email}\nCountry: ${user.country}\n\nThis will permanently remove this user from the database. This action cannot be undone.\n\nAre you sure?`)) { onDelete(user.id); onClose(); } }}
              disabled={deletingId===user.id}
              className="py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 text-red-400 hover:bg-red-500/10 border border-red-500/20 disabled:opacity-40">
              {deletingId===user.id ? <RefreshCw size={12} className="animate-spin" /> : <Trash2 size={13} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Deposit Card (used in Deposits tab) ── */
function DepositCard({ user, onView, onAccept, onReject, reviewingId }: {
  user: User;
  onView: () => void;
  onAccept: () => void;
  onReject: () => void;
  reviewingId: string | null;
}) {
  const busy = reviewingId === user.id;
  const approved = user.paymentStatus === "Paid";
  return (
    <div className="rounded-2xl border overflow-hidden"
      style={{ background: "#0f172a", borderColor: approved ? "rgba(34,197,94,0.2)" : "rgba(96,165,250,0.18)" }}>
      {/* top bar */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]" style={{ background: "#0b1220" }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-black flex-shrink-0"
            style={{ background: "rgba(147,51,234,0.15)", color: GOLD }}>
            {user.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-white text-sm">{user.fullName}</p>
            <p className="text-[10px] text-white/40">{user.email} · {user.country}</p>
          </div>
        </div>
        {approved ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold"
            style={{ background: "rgba(34,197,94,0.12)", color: "#86efac", border: "1px solid rgba(34,197,94,0.25)" }}>
            <CheckCircle size={9} /> Approved
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold animate-pulse"
            style={{ background: "rgba(96,165,250,0.12)", color: "#93c5fd", border: "1px solid rgba(96,165,250,0.25)" }}>
            <Clock size={9} /> Pending
          </span>
        )}
      </div>

      {/* body */}
      <div className="p-5">
        {/* receipt preview */}
        {user.receiptUrl === "image" || user.receiptUrl?.startsWith("data:image") ? (
          <div className="relative mb-4 cursor-pointer group" onClick={onView}>
            <div className="w-full h-40 rounded-xl border border-white/[0.06] flex items-center justify-center"
              style={{ background: "rgba(0,0,0,0.4)" }}>
              <FileImage size={32} className="text-blue-400/50" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: "rgba(0,0,0,0.55)" }}>
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <Eye size={18} /> View Full Receipt
              </div>
            </div>
          </div>
        ) : user.receiptUrl === "pdf" || user.receiptUrl?.startsWith("data:application/pdf") ? (
          <button onClick={onView}
            className="w-full h-24 rounded-xl border border-dashed border-blue-500/30 flex flex-col items-center justify-center gap-2 hover:border-blue-500/50 transition-colors mb-4 text-blue-400 hover:text-blue-300">
            <FileImage size={24} />
            <span className="text-xs font-semibold">View PDF Receipt</span>
          </button>
        ) : (
          <button onClick={onView}
            className="w-full h-24 rounded-xl border border-dashed border-white/10 flex flex-col items-center justify-center gap-2 hover:border-white/20 transition-colors mb-4 text-white/30 hover:text-white/50">
            <FileImage size={24} />
            <span className="text-xs font-semibold">No receipt file</span>
          </button>
        )}

        {/* meta */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="rounded-lg p-2.5 border border-white/[0.06]" style={{ background: "rgba(255,255,255,0.025)" }}>
            <p className="text-[9px] text-white/30 uppercase tracking-widest mb-0.5">Amount</p>
            <p className="text-sm font-black" style={{ color: GOLD }}>{user.currency} {user.amount.toLocaleString()}</p>
          </div>
          <div className="rounded-lg p-2.5 border border-white/[0.06]" style={{ background: "rgba(255,255,255,0.025)" }}>
            <p className="text-[9px] text-white/30 uppercase tracking-widest mb-0.5">Phone</p>
            <p className="text-sm font-semibold text-white/80">{user.phone}</p>
          </div>
        </div>

        {user.senderName && (
          <div className="rounded-lg p-2.5 mb-2 border border-white/[0.06]" style={{ background: "rgba(96,165,250,0.04)" }}>
            <p className="text-[9px] text-white/30 uppercase tracking-widest mb-0.5">Sender Name</p>
            <p className="text-sm font-semibold text-white/80">{user.senderName}</p>
          </div>
        )}

        {user.receiptNote && (
          <div className="rounded-lg p-3 mb-4 border border-white/[0.06] text-xs text-white/50 italic"
            style={{ background: "rgba(255,255,255,0.02)" }}>
            "{user.receiptNote}"
          </div>
        )}

        {/* download receipt */}
        {user.receiptUrl && (
          <a
            href={user.receiptUrl}
            download={`receipt-${user.fullName.replace(/\s+/g, "_")}-${user.country}.png`}
            className="w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-white/[0.08] text-white/40 hover:text-white/70 hover:border-white/15 transition-all mb-3"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Save Receipt
          </a>
        )}

        {/* actions */}
        {!approved ? (
          <div className="flex gap-2">
            <button onClick={onReject} disabled={busy}
              className="flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 disabled:opacity-40 transition-all">
              {busy ? <RefreshCw size={13} className="animate-spin" /> : <ThumbsDown size={13} />} Reject
            </button>
            <button onClick={onAccept} disabled={busy}
              className="flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-40 transition-all"
              style={{ background: "#22c55e", color: "#fff" }}>
              {busy ? <RefreshCw size={13} className="animate-spin" /> : <ThumbsUp size={13} />} Approve
            </button>
          </div>
        ) : (
          <button onClick={onView}
            className="w-full py-3 rounded-xl text-xs font-bold border border-white/[0.08] text-white/40 hover:text-white/60 transition-colors">
            View Receipt
          </button>
        )}

        {user.receiptSubmittedAt && (
          <p className="text-center text-[10px] text-white/25 mt-3">
            Submitted {fmt(user.receiptSubmittedAt)}
          </p>
        )}
      </div>
    </div>
  );
}

/* ════════════════ Main Dashboard ════════════════ */
export default function Admin() {
  const [secret,        setSecret]        = useState<string|null>(() => sessionStorage.getItem("admin_secret"));
  const [users,         setUsers]         = useState<User[]>([]);
  const [stats,         setStats]         = useState<Stats>({ total:0, paid:0, pending:0, today:0 });
  const [loading,       setLoading]       = useState(false);
  const [search,        setSearch]        = useState("");
  const [statusFilter,  setStatusFilter]  = useState<""|"Pending"|"Paid">("");
  const [countryFilter, setCountryFilter] = useState("");
  const [packageFilter, setPackageFilter] = useState<""|"Velora Platinum"|"Velora Gold"|"Standard"|"Glam Prime">();
  const [countries,     setCountries]     = useState<string[]>([]);
  const [showEmailer,   setShowEmailer]   = useState(false);
  const [deletingId,    setDeletingId]    = useState<string|null>(null);
  const [updatingId,    setUpdatingId]    = useState<string|null>(null);
  const [reviewingId,   setReviewingId]   = useState<string|null>(null);
  const [error,         setError]         = useState("");
  const [receiptModal,  setReceiptModal]  = useState<User|null>(null);
  const [detailUser,    setDetailUser]    = useState<User|null>(null);
  const [tab,           setTab]           = useState<"users"|"deposits"|"messages"|"launch"|"coupons"|"audit"|"mongo">("users");
  const [auditEmail,    setAuditEmail]    = useState("");
  const [auditLoading,  setAuditLoading]  = useState(false);
  const [auditError,    setAuditError]    = useState("");
  const [auditResult,   setAuditResult]   = useState<{ user: any; loginEvents: any[] } | null>(null);
  const [chatUsers,     setChatUsers]     = useState<{email:string;name:string;phone:string;country:string;lastMessage:string;lastAt:string;unread:number}[]>([]);
  const [selectedChat,  setSelectedChat]  = useState<string|null>(null);
  const [chatMessages,  setChatMessages]  = useState<any[]>([]);
  const [chatLoading,   setChatLoading]   = useState(false);
  const [chatError,     setChatError]     = useState("");
  const [chatDraft,     setChatDraft]     = useState("");
  const [chatSending,   setChatSending]   = useState(false);
  const [lastUpdated,   setLastUpdated]   = useState<Date|null>(null);
  const [page,          setPage]          = useState(1);
  const [pageSize,      setPageSize]      = useState(50);
  const [totalCount,    setTotalCount]    = useState(0);
  const [depositUsers,  setDepositUsers]  = useState<User[]>([]);
  const [depositPage,   setDepositPage]   = useState(1);
  const [depositPageSize, setDepositPageSize] = useState(50);
  const [depositTotal,  setDepositTotal]  = useState(0);
  const [depositLoading, setDepositLoading] = useState(false);
  const [depositError,  setDepositError]  = useState("");
  const [receiptData,   setReceiptData]   = useState<Record<string,string>>({});
  const { copied: cellCopied, copy: copyCell } = useCopy();

  const [launchUrlInput,        setLaunchUrlInput]        = useState("");
  const [launchSaving,          setLaunchSaving]          = useState(false);
  const [launchSaved,           setLaunchSaved]           = useState(false);
  const [launchRemoving,        setLaunchRemoving]        = useState(false);
  const [launchEmailOverride,   setLaunchEmailOverride]   = useState("");
  const [launchPasswordOverride,setLaunchPasswordOverride]= useState("");
  const [launchOverrideSaving,  setLaunchOverrideSaving]  = useState(false);
  const [launchOverrideSaved,   setLaunchOverrideSaved]   = useState(false);
  const [launchSending,         setLaunchSending]         = useState(false);
  const [launchResult,          setLaunchResult]          = useState<{ sent: number; failed: number; total: number; byProvider?: Record<string, number> } | null>(null);
  const [launchError,           setLaunchError]           = useState("");

  interface CouponOrder {
    id: string; fullName: string; whatsapp: string; quantity: number;
    receiptUrl: string | null; status: string; couponCode: string | null;
    createdAt: string; deliveredAt: string | null;
  }
  const [couponOrders,     setCouponOrders]     = useState<CouponOrder[]>([]);
  const [couponLoading,    setCouponLoading]    = useState(false);
  const [couponError,      setCouponError]      = useState("");
  const [couponInputs,     setCouponInputs]     = useState<Record<string, string[]>>({});
  const [couponInputTab,   setCouponInputTab]   = useState<Record<string, number>>({});
  const [couponDelivering, setCouponDelivering] = useState<string | null>(null);
  const [couponDelivered,  setCouponDelivered]  = useState<string | null>(null);
  const [couponReceiptModal, setCouponReceiptModal] = useState<{ id: string; url: string | null } | null>(null);
  const [couponReceiptData,  setCouponReceiptData]  = useState<Record<string, string>>({});

  /* ── MongoDB ── */
  const [mongoStats,       setMongoStats]       = useState<{ total: number; paid: number; pending: number; today: number; mongoConnected: boolean } | null>(null);
  const [mongoUsers,       setMongoUsers]       = useState<any[]>([]);
  const [mongoLoading,     setMongoLoading]     = useState(false);
  const [mongoError,       setMongoError]       = useState("");
  const [mongoSyncing,     setMongoSyncing]     = useState(false);
  const [mongoImporting,   setMongoImporting]   = useState(false);
  const [pgTotal,          setPgTotal]          = useState(0);

  const hdrs = { "x-admin-secret": secret || "" };

  const fetchUsers = useCallback(async () => {
    if (!secret) return;
    setLoading(true); setError("");
    try {
      const p = new URLSearchParams();
      if (statusFilter)  p.set("status",  statusFilter);
      if (countryFilter) p.set("country", countryFilter);
      if (packageFilter) p.set("pkg",     packageFilter);
      if (search)        p.set("search",  search);
      p.set("page", String(page));
      p.set("limit", String(pageSize));
      const r = await fetch(`${API}/users?${p}`, { headers: hdrs });
      if (r.status === 401) { setSecret(null); sessionStorage.removeItem("admin_secret"); return; }
      const d = await r.json();
      setUsers(d.users || []);
      setStats(d.stats || { total:0, paid:0, pending:0, today:0 });
      if (d.pagination) {
        setPage(d.pagination.page);
        setPageSize(d.pagination.limit);
        setTotalCount(d.pagination.totalCount);
      }
      setLastUpdated(new Date());
    } catch { setError("Failed to load users."); }
    finally { setLoading(false); }
  }, [secret, statusFilter, countryFilter, packageFilter, search, page, pageSize]);

  const fetchCountries = useCallback(async () => {
    if (!secret) return;
    try {
      const r = await fetch(`${API}/users/countries`, { headers: hdrs });
      const d = await r.json();
      setCountries(d.countries || []);
    } catch {}
  }, [secret]);

  const fetchDeposits = useCallback(async () => {
    if (!secret) return;
    setDepositLoading(true); setDepositError("");
    try {
      /* Try the dedicated deposits endpoint first (newer deployments) */
      let r = await fetch(`${API}/deposits?page=${depositPage}&limit=${depositPageSize}`, { headers: hdrs });
      if (r.ok) {
        const d = await r.json();
        setDepositUsers(d.deposits || []);
        if (d.pagination) {
          setDepositPage(d.pagination.page);
          setDepositPageSize(d.pagination.limit);
          setDepositTotal(d.pagination.totalCount);
        }
        setDepositLoading(false);
        return;
      }
      /* Fallback: fetch all users and filter locally for deposits (works on older deployments) */
      const p = new URLSearchParams();
      p.set("limit", "9999");
      r = await fetch(`${API}/users?${p}`, { headers: hdrs });
      if (r.status === 401) { setSecret(null); sessionStorage.removeItem("admin_secret"); return; }
      const d = await r.json();
      const allDeposits = (d.users || []).filter((u: User) => !!u.receiptUrl);
      setDepositTotal(allDeposits.length);
      const start = (depositPage - 1) * depositPageSize;
      setDepositUsers(allDeposits.slice(start, start + depositPageSize));
    } catch { setDepositError("Failed to load deposits."); }
    finally { setDepositLoading(false); }
  }, [secret, depositPage, depositPageSize]);

  useEffect(() => { fetchUsers(); fetchCountries(); }, [fetchUsers, fetchCountries]);
  useEffect(() => { if (tab === "deposits") fetchDeposits(); }, [tab, fetchDeposits]);
  useEffect(() => { if (tab === "messages") fetchMessages(); }, [tab]);
  useEffect(() => { if (tab === "launch") fetchLaunchSettings(); }, [tab]);
  useEffect(() => { if (tab === "coupons") fetchCouponOrders(); }, [tab]);
  useEffect(() => { if (tab === "mongo") { fetchMongoStats(); fetchMongoUsers(); } }, [tab]);

  async function fetchCouponOrders() {
    if (!secret) return;
    setCouponLoading(true); setCouponError("");
    try {
      const r = await fetch(`${API}/coupons`, { headers: hdrs });
      if (!r.ok) throw new Error("Failed");
      const d = await r.json();
      setCouponOrders(d.orders || []);
    } catch { setCouponError("Failed to load coupon orders"); }
    finally { setCouponLoading(false); }
  }

  async function fetchMongoStats() {
    if (!secret) return;
    setMongoLoading(true);
    try {
      const r = await fetch(`${API}/mongo/stats`, { headers: hdrs });
      if (!r.ok) throw new Error("Failed");
      const d = await r.json();
      setMongoStats(d.mongoStats || null);
      setMongoError("");
    } catch { setMongoError("Failed to load MongoDB stats"); }
    finally { setMongoLoading(false); }
  }

  async function fetchMongoUsers() {
    if (!secret) return;
    setMongoLoading(true);
    try {
      const r = await fetch(`${API}/mongo/users`, { headers: hdrs });
      if (!r.ok) throw new Error("Failed");
      const d = await r.json();
      setMongoUsers(d.users || []);
      setMongoError("");
    } catch { setMongoError("Failed to load MongoDB users"); }
    finally { setMongoLoading(false); }
  }

  async function syncToMongo() {
    if (!secret) return;
    setMongoSyncing(true);
    try {
      const r = await fetch(`${API}/mongo/sync`, {
        method: "POST",
        headers: hdrs,
      });
      if (!r.ok) throw new Error("Failed");
      const d = await r.json();
      setMongoStats(d.mongoStats || null);
      alert(`Synced ${d.synced} users to MongoDB successfully!`);
      fetchMongoUsers();
    } catch { alert("Failed to sync to MongoDB"); }
    finally { setMongoSyncing(false); }
  }

  async function importFromMongo() {
    if (!secret) return;
    const ok = confirm(`Import ALL ${mongoStats?.total ?? 0} users from MongoDB into PostgreSQL? This will restore your database with imported data.\n\nAlready existing users will be skipped.\n\nContinue?`);
    if (!ok) return;
    setMongoImporting(true);
    try {
      const r = await fetch(`${API}/mongo/import`, {
        method: "POST",
        headers: hdrs,
      });
      if (!r.ok) throw new Error("Failed");
      const d = await r.json();
      setPgTotal(d.pgTotal ?? 0);
      alert(`Import complete!\n• Imported: ${d.imported} users\n• Skipped (duplicates): ${d.skipped} users\n• PostgreSQL total now: ${d.pgTotal} users`);
      fetchUsers();
    } catch { alert("Failed to import from MongoDB"); }
    finally { setMongoImporting(false); }
  }

  async function deliverCoupon(id: string, qty: number) {
    const codes = (couponInputs[id] || []).map(c => c.trim()).filter(Boolean);
    if (codes.length === 0) return;
    if (codes.length < qty) {
      alert(`This order requires ${qty} Glam Key${qty > 1 ? "s" : ""}. You filled ${codes.length}. Please fill all ${qty} fields.`);
      return;
    }
    setCouponDelivering(id);
    try {
      const r = await fetch(`${API}/coupons/${id}/deliver`, {
        method: "POST", headers: { ...hdrs, "Content-Type": "application/json" },
        body: JSON.stringify({ couponCodes: codes }),
      });
      if (!r.ok) throw new Error("Failed");
      setCouponDelivered(id);
      setCouponOrders(prev => prev.map(o => o.id === id ? { ...o, status: "delivered", couponCode: codes.join(", ") } : o));
      setTimeout(() => setCouponDelivered(null), 3000);
    } catch { alert("Failed to deliver. Please try again."); }
    finally { setCouponDelivering(null); }
  }

  async function openCouponReceipt(order: { id: string; receiptUrl: string | null }) {
    if (couponReceiptData[order.id]) { setCouponReceiptModal({ id: order.id, url: couponReceiptData[order.id] }); return; }
    if (order.receiptUrl) { setCouponReceiptData(p => ({ ...p, [order.id]: order.receiptUrl! })); setCouponReceiptModal({ id: order.id, url: order.receiptUrl }); return; }
    try {
      const r = await fetch(`${API}/coupons/${order.id}/receipt`, { headers: hdrs });
      const d = await r.json();
      if (d.receiptUrl) { setCouponReceiptData(p => ({ ...p, [order.id]: d.receiptUrl })); setCouponReceiptModal({ id: order.id, url: d.receiptUrl }); }
    } catch {}
  }

  const fetchLaunchSettings = useCallback(async () => {
    if (!secret) return;
    try {
      const r = await fetch(`${API}/settings`, { headers: hdrs });
      if (!r.ok) return;
      const d = await r.json();
      setLaunchUrlInput(d.settings?.officialSiteUrl ?? "");
      setLaunchEmailOverride(d.settings?.officialLoginEmail ?? "");
      setLaunchPasswordOverride(d.settings?.officialLoginPassword ?? "");
    } catch {}
  }, [secret]);

  const patchSetting = async (key: string, value: string) => {
    await fetch(`${API}/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...hdrs },
      body: JSON.stringify({ key, value }),
    });
  };

  const saveLaunchUrl = async () => {
    if (!secret || !launchUrlInput.trim()) return;
    setLaunchSaving(true); setLaunchSaved(false); setLaunchError("");
    try {
      await patchSetting("officialSiteUrl", launchUrlInput.trim());
      setLaunchSaved(true); setTimeout(() => setLaunchSaved(false), 3000);
    } catch { setLaunchError("Network error."); }
    finally { setLaunchSaving(false); }
  };

  const removeUrl = async () => {
    if (!secret) return;
    if (!window.confirm("Remove the official site URL?\n\nThis will hide the Site Access card for all members until you add a new URL.")) return;
    setLaunchRemoving(true); setLaunchError("");
    try {
      await patchSetting("officialSiteUrl", "");
      setLaunchUrlInput("");
    } catch { setLaunchError("Network error."); }
    finally { setLaunchRemoving(false); }
  };

  const saveOverrides = async () => {
    if (!secret) return;
    setLaunchOverrideSaving(true); setLaunchOverrideSaved(false); setLaunchError("");
    try {
      await Promise.all([
        patchSetting("officialLoginEmail",    launchEmailOverride.trim()),
        patchSetting("officialLoginPassword", launchPasswordOverride.trim()),
      ]);
      setLaunchOverrideSaved(true); setTimeout(() => setLaunchOverrideSaved(false), 3000);
    } catch { setLaunchError("Network error."); }
    finally { setLaunchOverrideSaving(false); }
  };

  const sendLaunchEmails = async () => {
    if (!secret) return;
    const confirmed = window.confirm(
      `This will send the official launch email with login credentials to ALL paid users.\n\nEach user will receive:\n• The official website link\n• Their login email\n• Their unique password\n\nThis action cannot be undone. Proceed?`
    );
    if (!confirmed) return;
    setLaunchSending(true); setLaunchResult(null); setLaunchError("");
    try {
      const r = await fetch(`${API}/launch-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...hdrs },
        body: JSON.stringify({}),
      });
      const d = await r.json();
      if (!r.ok) { setLaunchError(d.error || "Failed to send."); }
      else { setLaunchResult({ sent: d.sent, failed: d.failed, total: d.total, byProvider: d.byProvider }); }
    } catch { setLaunchError("Network error."); }
    finally { setLaunchSending(false); }
  };

  const fetchMessages = useCallback(async () => {
    if (!secret) return;
    setChatLoading(true); setChatError("");
    try {
      const r = await fetch(`${API}/messages`, { headers: hdrs });
      if (r.status === 401) { setSecret(null); sessionStorage.removeItem("admin_secret"); return; }
      const d = await r.json();
      const msgs = d.messages || [];
      // group by email
      const grouped: Record<string, any> = {};
      msgs.forEach((m: any) => {
        if (!grouped[m.email]) grouped[m.email] = m;
        else if (new Date(m.createdAt) > new Date(grouped[m.email].createdAt)) grouped[m.email] = m;
      });
      const users = Object.values(grouped).map((m: any) => ({
        email: m.email,
        name: m.name,
        phone: m.phone,
        country: m.country,
        lastMessage: m.content,
        lastAt: m.createdAt,
        unread: msgs.filter((x: any) => x.email === m.email && !x.isAdmin).length,
      })).sort((a: any, b: any) => new Date(b.lastAt).getTime() - new Date(a.lastAt).getTime());
      setChatUsers(users);
      setChatMessages(msgs);
    } catch { setChatError("Failed to load messages."); }
    finally { setChatLoading(false); }
  }, [secret]);

  const sendAdminReply = async (email: string) => {
    if (!chatDraft.trim() || !email) return;
    setChatSending(true);
    try {
      const u = chatUsers.find((c) => c.email === email);
      const r = await fetch(`${API}/messages`, {
        method: "POST",
        headers: { ...hdrs, "Content-Type": "application/json" },
        body: JSON.stringify({
          name: u?.name || "Admin",
          email,
          phone: u?.phone || "",
          country: u?.country || "",
          content: chatDraft.trim(),
        }),
      });
      if (!r.ok) throw new Error("Failed");
      const d = await r.json();
      if (d.success) {
        setChatMessages((prev) => [...prev, d.message]);
        setChatDraft("");
      }
    } catch { setChatError("Reply failed. Try again."); }
    finally { setChatSending(false); }
  };

  /* Auto-poll every 30 seconds */
  useEffect(() => {
    if (!secret) return;
    const id = setInterval(() => { fetchUsers(); }, 30_000);
    return () => clearInterval(id);
  }, [secret, fetchUsers]);

  const handleLogin  = (s: string) => { sessionStorage.setItem("admin_secret", s); setSecret(s); };
  const handleLogout = ()           => { sessionStorage.removeItem("admin_secret"); setSecret(null); };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await fetch(`${API}/users/${id}`, { method: "DELETE", headers: hdrs });
      setUsers((p) => p.filter((u) => u.id !== id));
      setStats((p) => ({ ...p, total: p.total - 1 }));
    } catch {} finally { setDeletingId(null); }
  };

  const handleStatusToggle = async (user: User) => {
    const next = user.paymentStatus === "Pending" ? "Paid" : "Pending";
    setUpdatingId(user.id);
    try {
      const r = await fetch(`${API}/users/${user.id}/status`, {
        method:"PATCH", headers:{ ...hdrs,"Content-Type":"application/json" },
        body: JSON.stringify({ paymentStatus: next }),
      });
      const d = await r.json();
      if (d.success) {
        setUsers((p) => p.map((u) => u.id===user.id ? { ...u,...d.user } : u));
        setStats((p) => ({ ...p, paid:next==="Paid"?p.paid+1:p.paid-1, pending:next==="Pending"?p.pending+1:p.pending-1 }));
      }
    } catch {} finally { setUpdatingId(null); }
  };

  const openReceipt = async (user: User) => {
    const cached = receiptData[user.id];
    if (cached) {
      setReceiptModal({ ...user, receiptUrl: cached });
      return;
    }
    try {
      const r = await fetch(`${API}/users/${user.id}/receipt`, { headers: hdrs });
      if (!r.ok) { setReceiptModal(user); return; }
      const d = await r.json();
      if (d.receiptUrl) {
        setReceiptData((p) => ({ ...p, [user.id]: d.receiptUrl }));
        setReceiptModal({ ...user, receiptUrl: d.receiptUrl });
        return;
      }
    } catch {}
    setReceiptModal(user);
  };

  const handleReview = async (user: User, action: "accept"|"reject") => {
    setReviewingId(user.id);
    try {
      const r = await fetch(`${API}/users/${user.id}/review`, {
        method:"PATCH", headers:{ ...hdrs,"Content-Type":"application/json" },
        body: JSON.stringify({ action }),
      });
      const d = await r.json();
      if (d.success) {
        setUsers((p) => p.map((u) => u.id===user.id ? { ...u,...d.user } : u));
        if (action === "accept") setStats((p) => ({ ...p, paid:p.paid+1, pending:Math.max(0,p.pending-1) }));
        /* refresh the receipt modal & detail modal if open */
        setReceiptModal((prev) => prev?.id===user.id ? { ...prev,...d.user } : prev);
        setDetailUser((prev)   => prev?.id===user.id ? { ...prev,...d.user } : prev);
      }
    } catch {} finally { setReviewingId(null); }
  };

  if (!secret) return <LoginScreen onLogin={handleLogin} />;

  const pendingDeposits = depositUsers.filter((u) => needsReview(u)).length;

  return (
    <div className="min-h-screen text-white font-sans" style={{ background: "#020617" }}>

      {/* ── modals ── */}
      {showEmailer && <EmailComposer secret={secret} onClose={() => setShowEmailer(false)} />}

      {receiptModal && (
        <ReceiptModal
          user={receiptModal}
          onClose={() => setReceiptModal(null)}
          onAccept={() => handleReview(receiptModal, "accept")}
          onReject={() => handleReview(receiptModal, "reject")}
          reviewingId={reviewingId}
        />
      )}

      {detailUser && (
        <UserDetailModal
          user={detailUser}
          onClose={() => setDetailUser(null)}
          onDelete={handleDelete}
          onStatusToggle={handleStatusToggle}
          onOpenReceipt={(u) => openReceipt(u)}
          onReview={handleReview}
          updatingId={updatingId}
          deletingId={deletingId}
          reviewingId={reviewingId}
        />
      )}

      {/* ── header ── */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07]"
        style={{ background: "rgba(2,6,23,0.96)", backdropFilter: "blur(16px)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: GOLD }}>
              <BarChart3 size={16} color="#020617" />
            </div>
            <div>
              <h1 className="font-black text-sm text-white leading-none">Admin Dashboard</h1>
              <p className="text-[10px] text-white/35">Velora</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowEmailer(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold"
              style={{ background: "rgba(147,51,234,0.12)", color: GOLD, border: `1px solid rgba(147,51,234,0.2)` }}>
              <Mail size={13} /> Email Campaign
            </button>
            <div className="flex items-center gap-2">
              {lastUpdated && (
                <span className="hidden sm:flex items-center gap-1.5 text-[10px] text-white/30">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-400" />
                  </span>
                  Live · {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                </span>
              )}
              <button onClick={fetchUsers} className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/[0.06] transition-all" title="Refresh now">
                <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              </button>
            </div>
            <button onClick={handleLogout} className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">

        {/* ── stats ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Total Registered", value: stats.total,    icon: Users,       color: "#6366f1" },
            { label: "Paid Members",     value: stats.paid,     icon: CheckCircle, color: "#22c55e" },
            { label: "Pending Payment",  value: stats.pending,  icon: Clock,       color: GOLD      },
            { label: "Joined Today",     value: stats.today,    icon: TrendingUp,  color: "#34d399" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label}
              className="rounded-2xl p-4 border border-white/[0.06] relative overflow-hidden cursor-pointer transition-all hover:border-white/[0.12]"
              style={{ background: "rgba(255,255,255,0.025)" }}
              onClick={() => label === "Deposits Pending" && setTab("deposits")}>
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/30">{label}</p>
                <div className="p-1.5 rounded-lg" style={{ background: `${color}18` }}><Icon size={14} style={{ color }} /></div>
              </div>
              <p className="text-3xl font-black" style={{ color }}>{value}</p>
              {label === "Deposits Pending" && value > 0 && (
                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
              )}
            </div>
          ))}
        </div>

        {/* ── tab bar ── */}
        <div className="flex gap-1 mb-6 p-1 rounded-xl w-fit" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
          {([
            { id: "users",    label: "All Users",  icon: Users,         count: stats.total,                              alert: false },
            { id: "deposits", label: "Deposits",    icon: Wallet,        count: depositUsers.length,                      alert: pendingDeposits > 0 },
            { id: "messages", label: "Messages",    icon: MessageCircle, count: chatUsers.filter(c=>c.unread>0).length,   alert: chatUsers.some(c=>c.unread>0) },
            { id: "coupons",  label: "Coupons",     icon: Ticket,        count: couponOrders.filter(o=>o.status==="pending").length, alert: couponOrders.some(o=>o.status==="pending") },
            { id: "launch",   label: "Launch",      icon: Rocket,        count: null,                                     alert: false },
            { id: "audit",    label: "Audit Logs",  icon: ShieldCheck,   count: null,                                     alert: false },
            { id: "mongo",    label: "MongoDB",     icon: Globe,         count: mongoStats?.total ?? null,               alert: false },
          ] as { id: "users"|"deposits"|"messages"|"coupons"|"launch"|"audit"|"mongo"; label: string; icon: any; count: number|null; alert: boolean }[]).map(({ id, label, icon: Icon, count, alert }) => (
            <button key={id} onClick={() => setTab(id)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all"
              style={{
                background: tab===id ? (id==="deposits" ? "rgba(96,165,250,0.15)" : id==="launch" ? "rgba(147,51,234,0.15)" : id==="messages" ? "rgba(147,51,234,0.12)" : "rgba(255,255,255,0.08)") : "transparent",
                color:      tab===id ? (id==="deposits" ? "#93c5fd" : id==="launch" ? GOLD : id==="messages" ? GOLD : "rgba(255,255,255,0.9)") : "rgba(255,255,255,0.4)",
              }}>
              <Icon size={13} />
              {label}
              {count !== null && (
                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black"
                  style={{ background: (alert && tab!==id) ? "rgba(96,165,250,0.25)" : "rgba(255,255,255,0.08)", color: (alert && tab!==id) ? "#93c5fd" : "inherit" }}>
                  {count}
                </span>
              )}
              {alert && tab!==id && <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />}
            </button>
          ))}
        </div>

        {/* ═══════════════ DEPOSITS TAB ═══════════════ */}
        {tab === "deposits" && (
          <div>
            {depositLoading && (
              <div className="flex items-center justify-center gap-3 py-24 text-white/40">
                <RefreshCw size={18} className="animate-spin" /> Loading deposits…
              </div>
            )}
            {!depositLoading && depositError && (
              <div className="flex items-center justify-center gap-3 py-24 text-red-400/80">
                <AlertCircle size={18} /> {depositError}
              </div>
            )}
            {!depositLoading && !depositError && depositUsers.length === 0 && (
              <div className="text-center py-24 text-white/30">
                <Wallet size={40} className="mx-auto mb-3 opacity-30" />
                <p className="text-sm">No deposit receipts submitted yet</p>
                <p className="text-xs mt-1 text-white/20">Receipts will appear here when users upload them</p>
              </div>
            )}
            {!depositLoading && !depositError && depositUsers.length > 0 && (
              <>
                {pendingDeposits > 0 && (
                  <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-5 border border-blue-500/20"
                    style={{ background: "rgba(96,165,250,0.05)" }}>
                    <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse flex-shrink-0" />
                    <p className="text-sm text-blue-300 font-semibold">
                      {pendingDeposits} deposit{pendingDeposits > 1 ? "s" : ""} waiting for your review
                    </p>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {depositUsers.map((user) => (
                    <DepositCard
                      key={user.id}
                      user={user}
                      onView={() => openReceipt(user)}
                      onAccept={() => handleReview(user, "accept")}
                      onReject={() => handleReview(user, "reject")}
                      reviewingId={reviewingId}
                    />
                  ))}
                </div>
                {/* deposit pagination footer */}
                {depositTotal > depositPageSize && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6 px-1">
                    <p className="text-xs text-white/30">
                      Showing <span className="text-white/55 font-semibold">{depositUsers.length}</span> of <span className="text-white/55 font-semibold">{depositTotal}</span> deposits
                      <span className="text-white/25"> · Page {depositPage} of {Math.ceil(depositTotal / depositPageSize)}</span>
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setDepositPage((p) => Math.max(1, p - 1))}
                        disabled={depositPage <= 1}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.06] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      {Array.from({ length: Math.min(5, Math.ceil(depositTotal / depositPageSize)) }, (_, i) => {
                        const totalPages = Math.ceil(depositTotal / depositPageSize);
                        let pageNum: number;
                        if (totalPages <= 5) { pageNum = i + 1; }
                        else if (depositPage <= 3) { pageNum = i + 1; }
                        else if (depositPage >= totalPages - 2) { pageNum = totalPages - 4 + i; }
                        else { pageNum = depositPage - 2 + i; }
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setDepositPage(pageNum)}
                            className="w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center transition-all"
                            style={{
                              background: depositPage === pageNum ? "rgba(147,51,234,0.2)" : "transparent",
                              color: depositPage === pageNum ? GOLD : "rgba(255,255,255,0.4)",
                              border: depositPage === pageNum ? `1px solid rgba(147,51,234,0.3)` : "1px solid transparent",
                            }}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      <button
                        onClick={() => setDepositPage((p) => Math.min(Math.ceil(depositTotal / depositPageSize), p + 1))}
                        disabled={depositPage >= Math.ceil(depositTotal / depositPageSize)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.06] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                      >
                        <ChevronRight size={16} />
                      </button>
                      <select
                        value={depositPageSize}
                        onChange={(e) => { setDepositPageSize(Number(e.target.value)); setDepositPage(1); }}
                        className="ml-1 bg-white/[0.04] border border-white/[0.08] rounded-lg px-2 py-1 text-[10px] text-white/50 outline-none"
                      >
                        {[25, 50, 100].map((s) => (
                          <option key={s} value={s} style={{ background: "#0f172a" }}>{s}/page</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ═══════════════ USERS TAB ═══════════════ */}
        {tab === "users" && (
          <>
            {/* filters */}
            <div className="flex flex-wrap gap-3 mb-5">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
                <input type="text" placeholder="Search name, email or phone…" value={search} onChange={(e) => setSearch(e.target.value)}
                  className="w-full border rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-white/20 outline-none"
                  style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.07)" }} />
                {search && (
                  <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60"><X size={13} /></button>
                )}
              </div>
              <div className="relative">
                <Filter size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="border rounded-xl pl-9 pr-8 py-2.5 text-sm text-white outline-none appearance-none"
                  style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.07)" }}>
                  <option value=""        style={{ background: "#0f172a" }}>All Status</option>
                  <option value="Pending" style={{ background: "#0f172a" }}>Pending</option>
                  <option value="Paid"    style={{ background: "#0f172a" }}>Paid</option>
                </select>
                <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
              </div>
              {countries.length > 0 && (
                <div className="relative">
                  <Globe size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
                  <select value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)}
                    className="border rounded-xl pl-9 pr-8 py-2.5 text-sm text-white outline-none appearance-none"
                    style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.07)" }}>
                    <option value="" style={{ background: "#0f172a" }}>All Countries</option>
                    {countries.map((c) => <option key={c} value={c} style={{ background: "#0f172a" }}>{c}</option>)}
                  </select>
                  <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
                </div>
              )}
              <div className="relative">
                <Package size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
                <select value={packageFilter ?? ""} onChange={(e) => setPackageFilter(e.target.value as any)}
                  className="border rounded-xl pl-9 pr-8 py-2.5 text-sm text-white outline-none appearance-none"
                  style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.07)" }}>
                  <option value="" style={{ background: "#0f172a" }}>All Packages</option>
                  <option value="Standard"   style={{ background: "#0f172a" }}>Standard</option>
                  <option value="Velora Gold" style={{ background: "#0f172a" }}>Velora Gold</option>
                  <option value="Velora Platinum" style={{ background: "#0f172a" }}>Velora Platinum</option>
                  <option value="Glam Prime" style={{ background: "#0f172a" }}>Glam Prime (legacy)</option>
                  <option value="Standard" style={{ background: "#0f172a" }}>Standard (legacy)</option>
                </select>
                <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
              </div>
              <button onClick={() => setShowEmailer(true)}
                className="sm:hidden flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold"
                style={{ background: "rgba(147,51,234,0.12)", color: GOLD, border: `1px solid rgba(147,51,234,0.2)` }}>
                <Mail size={13} /> Email
              </button>
            </div>

            {error && (
              <div className="flex items-center justify-between gap-3 text-red-400 text-sm rounded-xl px-4 py-3 mb-4"
                style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
                <div className="flex items-center gap-2"><AlertCircle size={15} /> {error}</div>
                <button onClick={fetchUsers}
                  className="shrink-0 px-3 py-1 rounded-lg text-xs font-bold border border-red-400/30 hover:bg-red-400/10 transition-colors">
                  Retry
                </button>
              </div>
            )}

            {/* table */}
            <div className="rounded-2xl border border-white/[0.06] overflow-hidden" style={{ background: "rgba(255,255,255,0.02)" }}>
              {loading && users.length === 0 ? (
                <div className="flex items-center justify-center py-20"><RefreshCw size={24} className="animate-spin text-white/20" /></div>
              ) : users.length === 0 ? (
                <div className="text-center py-20 text-white/30">
                  <Users size={36} className="mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No users found</p>
                  {(statusFilter || countryFilter || packageFilter || search) && (
                    <button onClick={() => { setStatusFilter(""); setCountryFilter(""); setPackageFilter(""); setSearch(""); }}
                      className="mt-2 text-xs" style={{ color: GOLD }}>Clear filters</button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm min-w-[1060px]">
                    <thead>
                      <tr className="border-b border-white/[0.06]" style={{ background: "rgba(255,255,255,0.02)" }}>
                        {["Full Name","Username","Email","Phone Number","Package","Payment Status","Date Registered","Actions"].map((h) => (
                          <th key={h} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-white/25 whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => {
                        const hasDeposit = needsReview(user);
                        const rk = user.id;
                        return (
                          <tr key={user.id} className="border-b border-white/[0.04] transition-colors group"
                            style={{ background: hasDeposit ? "rgba(96,165,250,0.03)" : undefined }}
                            onMouseEnter={(e) => { if (!hasDeposit) e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = hasDeposit ? "rgba(96,165,250,0.03)" : ""; }}>

                            {/* full name */}
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-black"
                                  style={{ background: "rgba(147,51,234,0.12)", color: GOLD }}>
                                  {user.fullName.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-semibold text-white text-xs leading-none mb-0.5">{user.fullName}</p>
                                  <p className="text-white/30 text-[10px]">{user.country}</p>
                                  {user.package === "Glam Prime" && (
                                    <span className="inline-flex items-center gap-0.5 text-[8px] font-bold px-1 py-0.5 rounded mt-0.5" style={{ background: "rgba(147,51,234,0.15)", color: "#9333EA", border: "1px solid rgba(147,51,234,0.3)" }}>
                                      <Crown size={7} /> PRIME
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>

                            {/* username */}
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span className="text-xs font-mono" style={{ color: GOLD }}>@{uname(user.email)}</span>
                            </td>

                            {/* email */}
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <span className="text-white/60 text-xs">{user.email}</span>
                                <button onClick={() => copyCell(user.email, `e-${rk}`)}
                                  className="opacity-0 group-hover:opacity-100 p-1 rounded text-white/30 hover:text-white/70 transition-all">
                                  {cellCopied===`e-${rk}` ? <Check size={11} className="text-green-400" /> : <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>}
                                </button>
                              </div>
                            </td>

                            {/* phone */}
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <span className="text-white/60 text-xs">{user.phone}</span>
                                <button onClick={() => copyCell(user.phone, `p-${rk}`)}
                                  className="opacity-0 group-hover:opacity-100 p-1 rounded text-white/30 hover:text-white/70 transition-all">
                                  {cellCopied===`p-${rk}` ? <Check size={11} className="text-green-400" /> : <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>}
                                </button>
                              </div>
                            </td>

                            {/* package */}
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider"
                                style={user.package === "Glam Prime"
                                  ? { background: "rgba(147,51,234,0.14)", color: GOLD, border: "1px solid rgba(147,51,234,0.3)" }
                                  : { background: "rgba(148,163,184,0.1)", color: "#94a3b8", border: "1px solid rgba(148,163,184,0.2)" }
                                }>
                                <Package size={8} />
                                {user.package || "Standard"}
                              </span>
                            </td>

                            {/* status */}
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex flex-col gap-1">
                                <button onClick={() => handleStatusToggle(user)} disabled={updatingId===user.id}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider hover:scale-105 w-fit"
                                  style={{
                                    background: user.paymentStatus==="Paid" ? "rgba(34,197,94,0.12)" : "rgba(234,179,8,0.12)",
                                    color:      user.paymentStatus==="Paid" ? "#86efac" : "#fde047",
                                    border:     `1px solid ${user.paymentStatus==="Paid" ? "rgba(34,197,94,0.25)" : "rgba(234,179,8,0.25)"}`,
                                  }}>
                                  {updatingId===user.id ? <RefreshCw size={9} className="animate-spin" /> : user.paymentStatus==="Paid" ? <CheckCircle size={9} /> : <Clock size={9} />}
                                  {user.paymentStatus}
                                </button>
                                {hasDeposit && (
                                  <button onClick={() => openReceipt(user)}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold w-fit hover:opacity-80"
                                    style={{ background:"rgba(96,165,250,0.12)", color:"#93c5fd", border:"1px solid rgba(96,165,250,0.2)" }}>
                                    <FileImage size={8} /> Receipt
                                  </button>
                                )}
                              </div>
                            </td>

                            {/* date */}
                            <td className="px-4 py-3 text-white/40 text-xs whitespace-nowrap">{fmt(user.createdAt)}</td>

                            {/* actions */}
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center gap-1">
                                {/* Details */}
                                <button onClick={() => setDetailUser(user)}
                                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-semibold transition-all hover:scale-105"
                                  style={{ background:"rgba(99,102,241,0.12)", color:"#a5b4fc", border:"1px solid rgba(99,102,241,0.2)" }}>
                                  <Info size={11} /> Details
                                </button>

                                {/* View Deposit — prominent when receipt exists */}
                                {user.receiptUrl && (
                                  <button onClick={() => openReceipt(user)}
                                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-semibold transition-all hover:scale-105"
                                    style={{
                                      background: hasDeposit ? "rgba(96,165,250,0.15)" : "rgba(255,255,255,0.04)",
                                      color:      hasDeposit ? "#93c5fd" : "rgba(255,255,255,0.35)",
                                      border:     `1px solid ${hasDeposit ? "rgba(96,165,250,0.3)" : "rgba(255,255,255,0.08)"}`,
                                    }}>
                                    <Wallet size={11} />
                                    {hasDeposit ? "Deposit" : "Receipt"}
                                  </button>
                                )}

                                {/* Quick accept */}
                                {hasDeposit && (
                                  <button onClick={() => handleReview(user, "accept")} disabled={reviewingId===user.id}
                                    className="p-1.5 rounded-lg text-green-400 hover:bg-green-500/10 transition-all disabled:opacity-40" title="Approve">
                                    {reviewingId===user.id ? <RefreshCw size={11} className="animate-spin" /> : <ThumbsUp size={11} />}
                                  </button>
                                )}

                                {/* Quick reject */}
                                {hasDeposit && (
                                  <button onClick={() => handleReview(user, "reject")} disabled={reviewingId===user.id}
                                    className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-40" title="Reject">
                                    <ThumbsDown size={11} />
                                  </button>
                                )}

                                {/* Copy phone */}
                                <button onClick={() => copyCell(user.phone, `cp-${rk}`)}
                                  className="p-1.5 rounded-lg transition-all hover:scale-105"
                                  style={{ color: cellCopied===`cp-${rk}` ? "#86efac" : "rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.04)" }}>
                                  {cellCopied===`cp-${rk}` ? <Check size={11} /> : <Phone size={11} />}
                                </button>

                                {/* Copy all */}
                                <button onClick={() => copyCell(
                                  `Name: ${user.fullName}\nEmail: ${user.email}\nPhone: ${user.phone}\nCountry: ${user.country}\nAmount: ${user.currency} ${user.amount.toLocaleString()}\nStatus: ${user.paymentStatus}\nKey: ${user.userKey||"N/A"}`,
                                  `ca-${rk}`
                                )}
                                  className="p-1.5 rounded-lg transition-all hover:scale-105"
                                  style={{ color: cellCopied===`ca-${rk}` ? "#86efac" : GOLD, background: "rgba(147,51,234,0.06)", border:"1px solid rgba(147,51,234,0.15)" }}>
                                  {cellCopied===`ca-${rk}` ? <Check size={11} /> : <ClipboardList size={11} />}
                                </button>

                                {/* Reset Password */}
                                <button onClick={() => { if (confirm(`RESET PASSWORD for\n\nName: ${user.fullName}\nEmail: ${user.email}\n\nThis will generate a new random password for the user. They will need to be given the new password.\n\nProceed?`)) { const pw = Math.random().toString(36).slice(2,8)+'!A'+Math.floor(Math.random()*99); fetch(`${API}/users/${user.id}/password`, { method:'PATCH', headers:{...hdrs,'Content-Type':'application/json'}, body:JSON.stringify({newPassword:pw}) }).then(r=>r.json()).then(d=>{if(d.success){alert(`Password reset!\n\nNew password: ${pw}\n\nCopy this and send it to the user.`);navigator.clipboard.writeText(pw);}else{alert('Failed to reset password: '+(d.error||'Unknown error'));}}); } }}
                                  className="p-1.5 rounded-lg text-white/20 hover:text-yellow-400 hover:bg-yellow-500/10 transition-all"
                                  title="Reset password">
                                  <KeyRound size={12} />
                                </button>

                                {/* Delete */}
                                <button onClick={() => { if (confirm(`DELETE USER\n\nName: ${user.fullName}\nEmail: ${user.email}\nCountry: ${user.country}\n\nThis will permanently remove this user from the database. This action cannot be undone.\n\nAre you sure?`)) handleDelete(user.id); }}
                                  disabled={deletingId===user.id}
                                  className="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-40">
                                  {deletingId===user.id ? <RefreshCw size={12} className="animate-spin" /> : <Trash2 size={12} />}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* footer + pagination */}
              {users.length > 0 && (
                <div className="px-4 py-3 border-t border-white/[0.05]"
                  style={{ background: "rgba(255,255,255,0.01)" }}>
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                    {/* page info */}
                    <p className="text-xs text-white/30">
                      Showing <span className="text-white/55 font-semibold">{users.length}</span> of <span className="text-white/55 font-semibold">{totalCount}</span> users
                      {totalCount > pageSize && (
                        <span className="text-white/25"> · Page {page} of {Math.ceil(totalCount / pageSize)}</span>
                      )}
                    </p>
                    {/* pagination controls */}
                    {totalCount > pageSize && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          disabled={page <= 1}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.06] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        {Array.from({ length: Math.min(5, Math.ceil(totalCount / pageSize)) }, (_, i) => {
                          const totalPages = Math.ceil(totalCount / pageSize);
                          let pageNum: number;
                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (page <= 3) {
                            pageNum = i + 1;
                          } else if (page >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = page - 2 + i;
                          }
                          return (
                            <button
                              key={pageNum}
                              onClick={() => setPage(pageNum)}
                              className="w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center transition-all"
                              style={{
                                background: page === pageNum ? "rgba(147,51,234,0.2)" : "transparent",
                                color: page === pageNum ? GOLD : "rgba(255,255,255,0.4)",
                                border: page === pageNum ? `1px solid rgba(147,51,234,0.3)` : "1px solid transparent",
                              }}
                            >
                              {pageNum}
                            </button>
                          );
                        })}
                        <button
                          onClick={() => setPage((p) => Math.min(Math.ceil(totalCount / pageSize), p + 1))}
                          disabled={page >= Math.ceil(totalCount / pageSize)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.06] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        >
                          <ChevronRight size={16} />
                        </button>
                        {/* page size selector */}
                        <select
                          value={pageSize}
                          onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                          className="ml-1 bg-white/[0.04] border border-white/[0.08] rounded-lg px-2 py-1 text-[10px] text-white/50 outline-none"
                        >
                          {[25, 50, 100].map((s) => (
                            <option key={s} value={s} style={{ background: "#0f172a" }}>{s}/page</option>
                          ))}
                        </select>
                      </div>
                    )}
                    {/* legend */}
                    <div className="flex items-center gap-4 text-[10px] text-white/25">
                      <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-400/60" /> Paid</span>
                      <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-yellow-400/60" /> Pending</span>
                      <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-400/60" /> Has Deposit</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* ═══════════════ LAUNCH CONTROL TAB ═══════════════ */}
        {tab === "launch" && (
          <div className="max-w-2xl space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4 p-6 rounded-2xl" style={{ background: "rgba(147,51,234,0.07)", border: "1px solid rgba(147,51,234,0.2)" }}>
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(147,51,234,0.12)", border: "1px solid rgba(147,51,234,0.3)" }}>
                <Rocket size={22} style={{ color: GOLD }} />
              </div>
              <div>
                <h2 className="font-black text-white text-base">Launch Control</h2>
                <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>Set the official site URL and send credentials to all paid members at launch time.</p>
              </div>
            </div>

            {/* Step 1 — Set URL */}
            <div className="rounded-2xl overflow-hidden" style={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.07)" }}>
              <div className="px-5 py-4 border-b flex items-center gap-2" style={{ borderColor: "rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}>
                <Link size={13} style={{ color: GOLD }} />
                <p className="text-xs font-black text-white">Step 1 — Official Website URL</p>
              </div>
              <div className="p-5 space-y-4">
                <p className="text-xs" style={{ color: "rgba(255,255,255,0.45)" }}>
                  This URL appears in the member dashboard Site Access card. Removing it hides the green card for all members.
                </p>

                {/* URL row */}
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={launchUrlInput}
                    onChange={(e) => setLaunchUrlInput(e.target.value)}
                    placeholder="https://glamour.io"
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm outline-none transition-colors"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.9)" }}
                    onFocus={e => (e.currentTarget.style.borderColor = "rgba(147,51,234,0.4)")}
                    onBlur={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")}
                  />
                  <button onClick={saveLaunchUrl} disabled={launchSaving || !launchUrlInput.trim()}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all hover:scale-105 active:scale-95 disabled:opacity-40"
                    style={{ background: launchSaved ? "rgba(34,197,94,0.15)" : "rgba(147,51,234,0.12)", color: launchSaved ? "#86efac" : GOLD, border: `1px solid ${launchSaved ? "rgba(34,197,94,0.3)" : "rgba(147,51,234,0.25)"}` }}>
                    {launchSaving ? <RefreshCw size={12} className="animate-spin" /> : launchSaved ? <Check size={12} /> : <Save size={12} />}
                    {launchSaving ? "Saving…" : launchSaved ? "Saved!" : "Save"}
                  </button>
                  {launchUrlInput && (
                    <button onClick={removeUrl} disabled={launchRemoving}
                      className="px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 disabled:opacity-40"
                      style={{ background: "rgba(239,68,68,0.1)", color: "#f87171", border: "1px solid rgba(239,68,68,0.2)" }}>
                      {launchRemoving ? <RefreshCw size={11} className="animate-spin" /> : <X size={11} />}
                      Remove
                    </button>
                  )}
                </div>

                {launchUrlInput && (
                  <a href={launchUrlInput} target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[11px]" style={{ color: "rgba(147,51,234,0.5)" }}
                    onMouseEnter={e => (e.currentTarget as HTMLAnchorElement).style.color = GOLD}
                    onMouseLeave={e => (e.currentTarget as HTMLAnchorElement).style.color = "rgba(147,51,234,0.5)"}>
                    <ExternalLink size={10} /> Preview link
                  </a>
                )}

                {/* Credential overrides */}
                <div className="pt-2 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-3" style={{ color: "rgba(255,255,255,0.25)" }}>
                    Credential Overrides
                  </p>
                  <p className="text-xs mb-3" style={{ color: "rgba(255,255,255,0.4)" }}>
                    Leave blank to show each member their own email and key-derived password. Fill these in to show a custom email or password to <em>all</em> members on the Site Access card.
                  </p>
                  <div className="space-y-2">
                    {[
                      { label: "Login Email shown on dashboard",   placeholder: "e.g. member@glamour.io  (leave blank = user's own email)", value: launchEmailOverride,    setter: setLaunchEmailOverride    },
                      { label: "Password shown on dashboard",      placeholder: "e.g. fx-ABC123           (leave blank = member key)",        value: launchPasswordOverride, setter: setLaunchPasswordOverride },
                    ].map(({ label, placeholder, value, setter }) => (
                      <div key={label}>
                        <p className="text-[10px] text-white/30 mb-1">{label}</p>
                        <input
                          type="text"
                          value={value}
                          onChange={e => setter(e.target.value)}
                          placeholder={placeholder}
                          className="w-full px-3 py-2 rounded-xl text-xs outline-none"
                          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.8)", fontFamily: "Courier New, monospace" }}
                          onFocus={e => (e.currentTarget.style.borderColor = "rgba(147,51,234,0.35)")}
                          onBlur={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)")}
                        />
                      </div>
                    ))}
                  </div>
                  <button onClick={saveOverrides} disabled={launchOverrideSaving}
                    className="mt-3 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all hover:scale-105 active:scale-95 disabled:opacity-40"
                    style={{ background: launchOverrideSaved ? "rgba(34,197,94,0.12)" : "rgba(255,255,255,0.06)", color: launchOverrideSaved ? "#86efac" : "rgba(255,255,255,0.6)", border: `1px solid ${launchOverrideSaved ? "rgba(34,197,94,0.25)" : "rgba(255,255,255,0.1)"}` }}>
                    {launchOverrideSaving ? <RefreshCw size={11} className="animate-spin" /> : launchOverrideSaved ? <Check size={11} /> : <Save size={11} />}
                    {launchOverrideSaving ? "Saving…" : launchOverrideSaved ? "Saved!" : "Save Overrides"}
                  </button>
                </div>
              </div>
            </div>

            {/* Step 2 — Send Launch Email */}
            <div className="rounded-2xl overflow-hidden" style={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.07)" }}>
              <div className="px-5 py-4 border-b flex items-center gap-2" style={{ borderColor: "rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}>
                <Send size={13} style={{ color: "#60a5fa" }} />
                <p className="text-xs font-black text-white">Step 2 — Send Launch Email to All Paid Members</p>
              </div>
              <div className="p-5 space-y-4">
                <div className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }}>
                  <p className="text-xs font-bold text-white mb-1">What members will receive:</p>
                  <ul className="text-xs space-y-1" style={{ color: "rgba(255,255,255,0.5)" }}>
                    <li>• Subject: <span className="font-semibold" style={{ color: GOLD }}>🎉 Velora is Now Live — Your Access Credentials Inside</span></li>
                    <li>• The official website link as a clickable button</li>
                    <li>• Their login email address</li>
                    <li>• Their unique password (member key with lowercase fx)</li>
                    <li>• Getting-started instructions</li>
                  </ul>
                </div>

                {!launchUrlInput.trim() && (
                  <div className="flex items-center gap-2 text-xs text-amber-400 px-3 py-2 rounded-lg" style={{ background: "rgba(251,191,36,0.07)", border: "1px solid rgba(251,191,36,0.2)" }}>
                    <AlertCircle size={12} /> Save the official site URL in Step 1 before sending.
                  </div>
                )}

                {launchError && (
                  <div className="flex items-center gap-2 text-xs text-red-400 px-3 py-2 rounded-lg" style={{ background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.2)" }}>
                    <AlertCircle size={12} /> {launchError}
                  </div>
                )}

                {launchResult && (
                  <div className="rounded-xl p-4" style={{ background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.25)" }}>
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle size={14} style={{ color: "#4ade80" }} />
                      <p className="text-sm font-black" style={{ color: "#4ade80" }}>Launch emails sent!</p>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: "Total", value: launchResult.total,  color: "rgba(255,255,255,0.6)" },
                        { label: "Sent",  value: launchResult.sent,   color: "#4ade80" },
                        { label: "Failed",value: launchResult.failed, color: launchResult.failed > 0 ? "#f87171" : "rgba(255,255,255,0.3)" },
                      ].map(({ label, value, color }) => (
                        <div key={label} className="rounded-lg p-3 text-center" style={{ background: "rgba(0,0,0,0.2)" }}>
                          <p className="text-lg font-black" style={{ color }}>{value}</p>
                          <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.3)" }}>{label}</p>
                        </div>
                      ))}
                    </div>
                    {launchResult.byProvider && Object.keys(launchResult.byProvider).length > 0 && (
                      <p className="text-[10px] mt-2" style={{ color: "rgba(255,255,255,0.3)" }}>
                        By provider: {Object.entries(launchResult.byProvider).map(([k, v]) => `${k}: ${v}`).join(" · ")}
                      </p>
                    )}
                  </div>
                )}

                <button
                  onClick={sendLaunchEmails}
                  disabled={launchSending || !launchUrlInput.trim()}
                  className="w-full py-3.5 rounded-xl text-sm font-black flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-40"
                  style={{
                    background: "linear-gradient(135deg, #9333EA, #b8911f)",
                    color: "#020617",
                    boxShadow: "0 8px 24px rgba(147,51,234,0.25)",
                  }}
                >
                  {launchSending ? (
                    <><RefreshCw size={14} className="animate-spin" /> Sending launch emails…</>
                  ) : (
                    <><Rocket size={14} /> Send Launch Email to All Paid Members</>
                  )}
                </button>
                <p className="text-[10px] text-center" style={{ color: "rgba(255,255,255,0.2)" }}>
                  Only users with <strong>Paid</strong> status and a generated member key will receive this email.
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === "messages" && (
          <div className="flex gap-4 h-[calc(100vh-300px)] min-h-[400px]">
            {/* Sidebar: user list */}
            <div className="w-72 flex-shrink-0 rounded-2xl border overflow-hidden flex flex-col" style={{ borderColor: "rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.02)" }}>
              <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                <p className="text-xs font-bold text-white/60">Conversations</p>
                {chatUsers.some(c => c.unread > 0) && (
                  <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-blue-400/20 text-blue-300">
                    {chatUsers.filter(c => c.unread > 0).length} new
                  </span>
                )}
              </div>
              <div className="flex-1 overflow-y-auto">
                {chatLoading && chatUsers.length === 0 && (
                  <div className="text-center py-8 text-white/25 text-xs">Loading...</div>
                )}
                {chatError && (
                  <div className="text-center py-8 text-red-400/60 text-xs">{chatError}</div>
                )}
                {chatUsers.length === 0 && !chatLoading && (
                  <div className="text-center py-12 text-white/20">
                    <MessageCircle size={28} className="mx-auto mb-2 opacity-40" />
                    <p className="text-xs">No messages yet</p>
                  </div>
                )}
                {chatUsers.map((cu) => (
                  <button
                    key={cu.email}
                    onClick={() => setSelectedChat(cu.email)}
                    className="w-full text-left px-4 py-3 border-b transition-colors hover:bg-white/[0.03]"
                    style={{
                      borderColor: "rgba(255,255,255,0.04)",
                      background: selectedChat === cu.email ? "rgba(147,51,234,0.06)" : "transparent",
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-bold text-white/80 truncate pr-2">{cu.name}</p>
                      {cu.unread > 0 && (
                        <span className="flex-shrink-0 w-4 h-4 rounded-full bg-blue-400 text-white text-[9px] font-black flex items-center justify-center">{cu.unread}</span>
                      )}
                    </div>
                    <p className="text-[10px] text-white/30 truncate">{cu.lastMessage.slice(0, 60)}</p>
                    <p className="text-[9px] text-white/20 mt-0.5">{fmt(cu.lastAt)}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Chat area */}
            <div className="flex-1 rounded-2xl border overflow-hidden flex flex-col" style={{ borderColor: "rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.02)" }}>
              {!selectedChat && (
                <div className="flex-1 flex items-center justify-center text-white/20">
                  <div className="text-center">
                    <MessageCircle size={36} className="mx-auto mb-3 opacity-30" />
                    <p className="text-sm">Select a conversation to reply</p>
                  </div>
                </div>
              )}
              {selectedChat && (
                <>
                  {/* Header */}
                  <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                    <div>
                      <p className="text-xs font-bold text-white">{chatUsers.find(c => c.email === selectedChat)?.name}</p>
                      <p className="text-[10px] text-white/30">{selectedChat} · {chatUsers.find(c => c.email === selectedChat)?.country || "—"}</p>
                    </div>
                    <button onClick={() => setSelectedChat(null)} className="text-white/20 hover:text-white/50"><X size={14} /></button>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
                    {chatMessages
                      .filter((m) => m.email === selectedChat)
                      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
                      .map((m) => (
                        <div key={m.id} className={`flex ${m.isAdmin ? "justify-end" : "justify-start"}`}>
                          <div className={`max-w-[80%] rounded-xl px-3 py-2 text-xs ${m.isAdmin ? "rounded-tr-sm" : "rounded-tl-sm"}`}
                            style={{
                              background: m.isAdmin ? "rgba(147,51,234,0.12)" : "rgba(255,255,255,0.06)",
                              color: "rgba(255,255,255,0.85)",
                              border: m.isAdmin ? "1px solid rgba(147,51,234,0.2)" : "1px solid rgba(255,255,255,0.06)",
                            }}>
                            <p className="text-[10px] font-bold mb-0.5" style={{ color: m.isAdmin ? GOLD : "#93c5fd" }}>
                              {m.isAdmin ? "You (Admin)" : m.name}
                            </p>
                            <p className="leading-relaxed whitespace-pre-wrap">{m.content}</p>
                            <p className="text-[9px] text-white/20 mt-1">{fmt(m.createdAt)}</p>
                          </div>
                        </div>
                      ))}
                  </div>

                  {/* Reply input */}
                  <div className="px-4 py-3 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                    <div className="flex gap-2">
                      <textarea
                        value={chatDraft}
                        onChange={(e) => setChatDraft(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendAdminReply(selectedChat); } }}
                        placeholder="Type your reply..."
                        rows={2}
                        className="flex-1 px-3 py-2 rounded-xl text-xs bg-white/[0.04] border border-white/[0.08] text-white placeholder-white/25 outline-none focus:border-white/20 resize-none max-h-[80px]"
                      />
                      <button
                        onClick={() => sendAdminReply(selectedChat)}
                        disabled={chatSending || !chatDraft.trim()}
                        className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:opacity-30"
                        style={{ background: GOLD, color: "#020617" }}
                      >
                        {chatSending ? <span className="w-3 h-3 border-2 border-[#020617]/30 border-t-[#020617] rounded-full animate-spin" /> : <Send size={14} />}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ═══════════════ COUPONS TAB ═══════════════ */}
        {tab === "coupons" && (
          <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(147,51,234,0.1)", border: "1px solid rgba(147,51,234,0.25)" }}>
                  <Ticket size={18} style={{ color: GOLD }} />
                </div>
                <div>
                  <h2 className="font-black text-white text-base">Glam Key Orders</h2>
                  <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>{couponOrders.filter(o=>o.status==="pending").length} pending · {couponOrders.filter(o=>o.status==="delivered").length} delivered</p>
                </div>
              </div>
              <button onClick={fetchCouponOrders} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:opacity-80" style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.07)" }}>
                <RefreshCw size={11} className={couponLoading ? "animate-spin" : ""} /> Refresh
              </button>
            </div>

            {couponLoading && (
              <div className="flex items-center justify-center gap-3 py-24 text-white/40">
                <RefreshCw size={18} className="animate-spin" /> Loading orders…
              </div>
            )}
            {!couponLoading && couponError && (
              <div className="flex items-center justify-center gap-3 py-24 text-red-400/80">
                <AlertCircle size={18} /> {couponError}
              </div>
            )}
            {!couponLoading && !couponError && couponOrders.length === 0 && (
              <div className="text-center py-24" style={{ color: "rgba(255,255,255,0.2)" }}>
                <Package size={40} className="mx-auto mb-3 opacity-30" />
                <p className="text-sm">No coupon orders yet</p>
                <p className="text-xs mt-1 text-white/15">Orders appear here when members purchase Glam Keys</p>
              </div>
            )}

            {!couponLoading && !couponError && couponOrders.length > 0 && (
              <div className="space-y-3">
                {couponOrders.map(order => {
                  const isPending = order.status === "pending";
                  const justDone  = couponDelivered === order.id;
                  return (
                    <div key={order.id} className="rounded-2xl overflow-hidden"
                      style={{ background: "#0f172a", border: `1px solid ${isPending ? "rgba(251,191,36,0.25)" : "rgba(74,222,128,0.2)"}` }}>

                      {/* Order header */}
                      <div className="flex items-center justify-between px-5 py-3 border-b"
                        style={{ borderColor: "rgba(255,255,255,0.05)", background: isPending ? "rgba(251,191,36,0.04)" : "rgba(74,222,128,0.04)" }}>
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest"
                            style={{ background: isPending ? "rgba(251,191,36,0.12)" : "rgba(74,222,128,0.12)", color: isPending ? "#fbbf24" : "#4ade80" }}>
                            {order.status}
                          </span>
                          <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.3)" }}>
                            {new Date(order.createdAt).toLocaleDateString("en-NG", { day:"numeric", month:"short", year:"numeric" })}
                          </span>
                        </div>
                        {order.receiptUrl && (
                          <button onClick={() => openCouponReceipt(order)}
                            className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-bold transition-all hover:opacity-80"
                            style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.07)" }}>
                            <FileImage size={10} /> View Receipt
                          </button>
                        )}
                      </div>

                      {/* Buyer info */}
                      <div className="px-5 py-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          { label: "Name",      value: order.fullName                    },
                          { label: "WhatsApp",  value: order.whatsapp                    },
                          { label: "Qty / Total", value: `${order.quantity} key${order.quantity > 1 ? "s" : ""} — ₦${(order.quantity * 14000).toLocaleString("en-NG")}` },
                        ].map(({ label, value }) => (
                          <div key={label}>
                            <p className="text-[9px] font-bold uppercase tracking-widest mb-0.5" style={{ color: "rgba(255,255,255,0.25)" }}>{label}</p>
                            <p className="text-sm font-bold text-white/80">{value}</p>
                          </div>
                        ))}
                      </div>

                      {/* Delivered code display — one key per tab */}
                      {!isPending && order.couponCode && (
                        <div className="mx-5 mb-4 space-y-2">
                          {(order.couponCode ? order.couponCode.split(", ").filter(Boolean) : []).map((code, idx) => (
                            <div key={idx} className="rounded-xl p-3 flex items-center gap-3"
                              style={{ background: "rgba(74,222,128,0.05)", border: "1px solid rgba(74,222,128,0.2)" }}>
                              <Check size={13} style={{ color: "#4ade80", flexShrink: 0 }} />
                              <div className="flex-1 min-w-0">
                                <p className="text-[9px] font-black uppercase tracking-widest mb-0.5" style={{ color: "#4ade80" }}>Key {idx + 1}</p>
                                <p className="text-sm font-black" style={{ fontFamily: "Courier New, monospace", color: GOLD, letterSpacing: 3 }}>{code}</p>
                              </div>
                              <button
                                onClick={() => { navigator.clipboard.writeText(code); alert("Copied to clipboard!"); }}
                                className="px-3 py-1.5 rounded-lg text-[10px] font-black transition-all hover:scale-105 active:scale-95 flex-shrink-0"
                                style={{ background: "rgba(147,51,234,0.12)", color: GOLD, border: "1px solid rgba(147,51,234,0.3)" }}>
                                Copy
                              </button>
                            </div>
                          ))}
                          {order.deliveredAt && (
                            <p className="text-[9px] px-1" style={{ color: "rgba(255,255,255,0.2)" }}>
                              Delivered {new Date(order.deliveredAt).toLocaleDateString("en-NG", { day:"numeric", month:"short" })}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Deliver form (pending only) — tabbed key inputs */}
                      {isPending && (
                        <div className="px-5 pb-4">
                          <div className="space-y-3">
                            {/* Tabs: one per key */}
                            <div className="flex gap-1">
                              {Array.from({ length: order.quantity }).map((_, idx) => {
                                const vals = couponInputs[order.id] || [];
                                const active = (couponInputTab[order.id] || 0) === idx;
                                const filled = !!vals[idx]?.trim();
                                return (
                                  <button
                                    key={idx}
                                    onClick={() => setCouponInputTab(p => ({ ...p, [order.id]: idx }))}
                                    className="flex-1 py-2 rounded-xl text-[10px] font-black transition-all"
                                    style={{
                                      background: active ? "rgba(147,51,234,0.15)" : filled ? "rgba(34,197,94,0.08)" : "rgba(255,255,255,0.03)",
                                      border: active ? `1px solid rgba(147,51,234,0.4)` : filled ? "1px solid rgba(34,197,94,0.3)" : "1px solid rgba(255,255,255,0.06)",
                                      color: active ? GOLD : filled ? "#4ade80" : "rgba(255,255,255,0.3)",
                                    }}
                                  >
                                    {filled ? <Check size={9} className="inline mr-1" /> : null}
                                    Key {idx + 1}
                                  </button>
                                );
                              })}
                            </div>

                            {/* Active tab input */}
                            {(() => {
                              const vals = couponInputs[order.id] || [];
                              const activeIdx = couponInputTab[order.id] || 0;
                              return (
                                <div className="relative">
                                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black px-1.5 py-0.5 rounded" style={{ background: "rgba(147,51,234,0.12)", color: GOLD }}>
                                    Key {activeIdx + 1}
                                  </span>
                                  <input
                                    type="text"
                                    value={vals[activeIdx] || ""}
                                    onChange={e => {
                                      const newVals = [...vals];
                                      newVals[activeIdx] = e.target.value;
                                      setCouponInputs(p => ({ ...p, [order.id]: newVals }));
                                    }}
                                    placeholder="Enter Glam Key code"
                                    className="w-full px-4 py-2.5 pl-14 rounded-xl text-sm outline-none transition-colors"
                                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.9)", fontFamily: "Courier New, monospace", letterSpacing: 1 }}
                                    onFocus={e => (e.currentTarget.style.borderColor = "rgba(147,51,234,0.4)")}
                                    onBlur={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")}
                                  />
                                </div>
                              );
                            })()}

                            <button
                              onClick={() => deliverCoupon(order.id, order.quantity)}
                              disabled={!(couponInputs[order.id] || []).some(Boolean) || couponDelivering === order.id}
                              className="w-full py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-95 disabled:opacity-40"
                              style={{ background: justDone ? "rgba(34,197,94,0.15)" : `linear-gradient(135deg, ${GOLD}, #b8911f)`, color: justDone ? "#86efac" : "#08000F" }}>
                              {couponDelivering === order.id
                                ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                : justDone ? <><Check size={11} /> Delivered!</>
                                : <><Send size={11} /> Deliver All {order.quantity} Key{order.quantity > 1 ? "s" : ""}</>}
                            </button>
                          </div>
                          <p className="text-[10px] mt-2" style={{ color: "rgba(255,255,255,0.3)" }}>
                            Mark delivered then send {order.quantity} Glam Key{order.quantity > 1 ? "s" : ""} to <span style={{ color: GOLD }}>{order.whatsapp}</span> on WhatsApp.
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

        {/* Receipt modal */}
            {couponReceiptModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
                style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(10px)" }}
                onClick={() => setCouponReceiptModal(null)}>
                <div className="relative max-w-lg w-full rounded-2xl overflow-hidden"
                  style={{ background: "#0f172a", border: "1px solid rgba(147,51,234,0.2)" }}
                  onClick={e => e.stopPropagation()}>
                  <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: "rgba(255,255,255,0.07)" }}>
                    <span className="text-xs font-black text-white">Payment Receipt</span>
                    <button onClick={() => setCouponReceiptModal(null)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors"
                      style={{ color: "rgba(255,255,255,0.5)" }}><X size={13} /></button>
                  </div>
                  <div className="p-4">
                    {couponReceiptModal.url?.startsWith("data:image") || couponReceiptModal.url?.startsWith("http") ? (
                      <img src={couponReceiptModal.url} alt="Receipt" className="w-full rounded-xl object-contain max-h-[70vh]" />
                    ) : couponReceiptModal.url?.startsWith("data:application/pdf") ? (
                      <div className="text-center py-8">
                        <a href={couponReceiptModal.url} target="_blank" rel="noreferrer" className="text-sm font-bold" style={{ color: GOLD }}>Open PDF Receipt</a>
                      </div>
                    ) : (
                      <p className="text-center text-sm py-8" style={{ color: "rgba(255,255,255,0.4)" }}>No receipt available</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═══════════════ AUDIT LOGS TAB ═══════════════ */}
        {tab === "audit" && (
          <div>
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(147,51,234,0.1)", border: "1px solid rgba(147,51,234,0.25)" }}>
                <ShieldCheck size={18} style={{ color: GOLD }} />
              </div>
              <div>
                <h2 className="font-black text-white text-base">Audit Logs</h2>
                <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>Search login history and account activity by email</p>
              </div>
            </div>

            {/* Search bar */}
            <form onSubmit={async (e) => {
              e.preventDefault();
              const q = auditEmail.trim().toLowerCase();
              if (!q) return;
              setAuditLoading(true); setAuditError(""); setAuditResult(null);
              try {
                const r = await fetch(`${API}/audit-logs?email=${encodeURIComponent(q)}`, { headers: { "x-admin-secret": secret } });
                const d = await r.json();
                if (!r.ok) { setAuditError(d.error || "Failed to fetch audit logs"); }
                else { setAuditResult(d); }
              } catch { setAuditError("Network error. Please try again."); }
              finally { setAuditLoading(false); }
            }} className="flex gap-3 mb-6">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.3)" }} />
                <input
                  type="email"
                  value={auditEmail}
                  onChange={e => setAuditEmail(e.target.value)}
                  placeholder="Enter user email address…"
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", color: "rgba(255,255,255,0.9)" }}
                />
              </div>
              <button type="submit" disabled={!auditEmail.trim() || auditLoading}
                className="px-5 py-3 rounded-xl text-sm font-bold flex items-center gap-2 disabled:opacity-40 transition-all"
                style={{ background: GOLD, color: "#020617" }}>
                {auditLoading ? <RefreshCw size={14} className="animate-spin" /> : <Search size={14} />}
                {auditLoading ? "Searching…" : "Search"}
              </button>
            </form>

            {/* Error */}
            {auditError && (
              <div className="flex items-center gap-2 rounded-xl px-4 py-3 mb-5 text-sm text-red-400" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                <AlertCircle size={14} /> {auditError}
              </div>
            )}

            {/* Results */}
            {auditResult && (() => {
              const { user: u, loginEvents } = auditResult;
              const parseUA = (ua: string | null) => {
                if (!ua) return { device: "Unknown", browser: "Unknown" };
                const mob = /mobile|android|iphone|ipad/i.test(ua);
                let browser = "Unknown";
                if (/chrome/i.test(ua) && !/edg/i.test(ua)) browser = "Chrome";
                else if (/firefox/i.test(ua)) browser = "Firefox";
                else if (/safari/i.test(ua) && !/chrome/i.test(ua)) browser = "Safari";
                else if (/edg/i.test(ua)) browser = "Edge";
                else if (/opera|opr/i.test(ua)) browser = "Opera";
                return { device: mob ? "Mobile" : "Desktop", browser };
              };
              return (
                <div className="space-y-5">
                  {/* Account card */}
                  <div className="rounded-2xl p-5 border" style={{ background: "rgba(255,255,255,0.02)", borderColor: "rgba(147,51,234,0.2)" }}>
                    <p className="text-[10px] font-black uppercase tracking-widest mb-3" style={{ color: GOLD }}>Account Profile</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {[
                        { label: "Full Name",         value: u.fullName },
                        { label: "Email",             value: u.email },
                        { label: "Phone",             value: u.phone },
                        { label: "Country",           value: u.country },
                        { label: "Currency",          value: `${u.currency} ${u.amount?.toLocaleString()}` },
                        { label: "Payment Status",    value: u.paymentStatus },
                        { label: "User Key",          value: u.userKey || "—" },
                        { label: "Account Created",   value: fmt(u.createdAt) },
                        { label: "Last Updated",      value: fmt(u.updatedAt) },
                        { label: "Receipt Submitted", value: u.receiptSubmittedAt ? fmt(u.receiptSubmittedAt) : "—" },
                        { label: "Verification",      value: u.verificationStatus || "—" },
                        { label: "User ID",           value: u.id },
                      ].map(row => (
                        <div key={row.label} className="rounded-xl p-3 border border-white/[0.06]" style={{ background: "rgba(255,255,255,0.02)" }}>
                          <p className="text-[9px] uppercase tracking-widest mb-1" style={{ color: "rgba(255,255,255,0.3)" }}>{row.label}</p>
                          <p className="text-xs font-semibold truncate" style={{ color: row.label === "Payment Status" ? (u.paymentStatus === "Paid" ? "#86efac" : "#fbbf24") : "rgba(255,255,255,0.85)" }}>{row.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Login events table */}
                  <div className="rounded-2xl border overflow-hidden" style={{ borderColor: "rgba(255,255,255,0.07)" }}>
                    <div className="px-5 py-3 flex items-center justify-between border-b" style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.07)" }}>
                      <div className="flex items-center gap-2">
                        <ShieldCheck size={13} style={{ color: GOLD }} />
                        <span className="text-xs font-black text-white">Login Events</span>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black" style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)" }}>
                          {loginEvents.length} recorded
                        </span>
                      </div>
                      {loginEvents.length === 0 && (
                        <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.3)" }}>No logins recorded yet — tracking started after this feature was added</span>
                      )}
                    </div>
                    {loginEvents.length === 0 ? (
                      <div className="py-12 text-center">
                        <ShieldCheck size={32} className="mx-auto mb-3 opacity-20" style={{ color: "rgba(255,255,255,0.4)" }} />
                        <p className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.3)" }}>No login events recorded</p>
                        <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.2)" }}>Login tracking is now active — events will appear here after the user's next login</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs min-w-[640px]">
                          <thead>
                            <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}>
                              {["#", "Login Time", "IP Address", "Device", "Browser / User Agent"].map(h => (
                                <th key={h} className="px-4 py-3 text-left font-black uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.3)", fontSize: 9 }}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {loginEvents.map((ev: any, idx: number) => {
                              const { device, browser } = parseUA(ev.userAgent);
                              return (
                                <tr key={ev.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                                  className="hover:bg-white/[0.02] transition-colors">
                                  <td className="px-4 py-3 font-black" style={{ color: "rgba(255,255,255,0.2)" }}>{loginEvents.length - idx}</td>
                                  <td className="px-4 py-3 font-semibold" style={{ color: "rgba(255,255,255,0.8)" }}>{fmt(ev.createdAt)}</td>
                                  <td className="px-4 py-3">
                                    <div className="flex items-center gap-1.5">
                                      <MapPin size={10} style={{ color: "rgba(255,255,255,0.3)", flexShrink: 0 }} />
                                      <span className="font-mono" style={{ color: ev.ipAddress ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.25)" }}>
                                        {ev.ipAddress || "—"}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3">
                                    <div className="flex items-center gap-1.5">
                                      {device === "Mobile"
                                        ? <Smartphone size={11} style={{ color: GOLD }} />
                                        : <Monitor size={11} style={{ color: "rgba(255,255,255,0.4)" }} />}
                                      <span style={{ color: "rgba(255,255,255,0.6)" }}>{device}</span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 max-w-xs">
                                    <p style={{ color: "rgba(255,255,255,0.7)" }} className="font-semibold">{browser}</p>
                                    <p className="truncate mt-0.5" style={{ color: "rgba(255,255,255,0.25)", fontSize: 9 }}>{ev.userAgent || "—"}</p>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Empty state before search */}
            {!auditResult && !auditError && !auditLoading && (
              <div className="text-center py-20">
                <ShieldCheck size={48} className="mx-auto mb-4 opacity-20" style={{ color: "rgba(255,255,255,0.4)" }} />
                <p className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.3)" }}>Enter an email address above to view audit logs</p>
                <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.2)" }}>Shows account profile, login timestamps, IP addresses, and device info</p>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════ MONGODB TAB ══════════════════ */}
        {tab === "mongo" && (
          <div>
            {/* MongoDB stats bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {[
                { label: "MongoDB Total",   value: mongoStats?.total   ?? 0, icon: Globe,       color: "#6366f1" },
                { label: "Mongo Paid",      value: mongoStats?.paid    ?? 0, icon: CheckCircle, color: "#22c55e" },
                { label: "Mongo Pending",   value: mongoStats?.pending ?? 0, icon: Clock,       color: GOLD      },
                { label: "Mongo Today",     value: mongoStats?.today   ?? 0, icon: TrendingUp,  color: "#34d399" },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="rounded-2xl p-4 border border-white/[0.06]" style={{ background: "rgba(255,255,255,0.025)" }}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/30">{label}</p>
                    <div className="p-1.5 rounded-lg" style={{ background: `${color}18` }}><Icon size={14} style={{ color }} /></div>
                  </div>
                  <p className="text-3xl font-black" style={{ color }}>{value}</p>
                </div>
              ))}
            </div>

            {/* Sync button */}
            <div className="flex items-center gap-3 mb-6 flex-wrap">
              <button
                onClick={syncToMongo}
                disabled={mongoSyncing || mongoImporting}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold text-white hover:opacity-90 transition-opacity disabled:opacity-40"
                style={{ background: GOLD, color: "#020617" }}>
                <RefreshCw size={14} className={mongoSyncing ? "animate-spin" : ""} />
                {mongoSyncing ? "Syncing..." : "Sync All Users to MongoDB"}
              </button>
              <button
                onClick={importFromMongo}
                disabled={mongoSyncing || mongoImporting}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold border border-blue-400/40 hover:border-blue-400/80 text-blue-400 hover:bg-blue-400/10 transition-all disabled:opacity-40"
                style={{ background: "rgba(59,130,246,0.06)" }}>
                <Import size={14} />
                {mongoImporting ? "Importing..." : "Import from MongoDB"}
              </button>
              <button
                onClick={() => { fetchMongoStats(); fetchMongoUsers(); }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold border border-white/10 hover:border-white/20 text-white/60 hover:text-white transition-all">
                <RefreshCw size={14} /> Refresh
              </button>
              {mongoStats && !mongoStats.mongoConnected && (
                <span className="text-xs text-red-400 flex items-center gap-1">
                  <AlertCircle size={12} /> MongoDB disconnected
                </span>
              )}
              {mongoStats && mongoStats.mongoConnected && (
                <span className="text-xs text-green-400 flex items-center gap-1">
                  <CheckCircle size={12} /> MongoDB connected
                </span>
              )}
            </div>

            {mongoLoading && (
              <div className="flex items-center justify-center gap-3 py-24 text-white/40">
                <RefreshCw size={18} className="animate-spin" /> Loading MongoDB data…
              </div>
            )}
            {!mongoLoading && mongoError && (
              <div className="flex items-center justify-center gap-3 py-24 text-red-400/80">
                <AlertCircle size={18} /> {mongoError}
              </div>
            )}
            {!mongoLoading && !mongoError && mongoUsers.length === 0 && (
              <div className="text-center py-20">
                <Globe size={48} className="mx-auto mb-4 opacity-20" />
                <p className="text-sm font-semibold text-white/30">No users found in MongoDB</p>
                <p className="text-xs mt-1 text-white/20">Click "Sync All Users to MongoDB" to push your PostgreSQL users to MongoDB</p>
              </div>
            )}
            {!mongoLoading && !mongoError && mongoUsers.length > 0 && (
              <div className="overflow-x-auto rounded-2xl border border-white/[0.06]" style={{ background: "rgba(255,255,255,0.02)" }}>
                <table className="w-full text-xs min-w-[800px]">
                  <thead>
                    <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}>
                      {["#", "Name", "Email", "Phone", "Country", "Package", "Status", "Amount", "Date"].map(h => (
                        <th key={h} className="px-4 py-3 text-left font-black uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.3)", fontSize: 9 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {mongoUsers.map((u, idx) => (
                      <tr key={u._id || u.id || idx} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-4 py-3 font-black" style={{ color: "rgba(255,255,255,0.2)" }}>{idx + 1}</td>
                        <td className="px-4 py-3 font-semibold" style={{ color: "rgba(255,255,255,0.8)" }}>{u.fullName || u.full_name || "—"}</td>
                        <td className="px-4 py-3" style={{ color: "rgba(255,255,255,0.5)" }}>{u.email || "—"}</td>
                        <td className="px-4 py-3 font-mono" style={{ color: "rgba(255,255,255,0.4)" }}>{u.phone || "—"}</td>
                        <td className="px-4 py-3" style={{ color: "rgba(255,255,255,0.5)" }}>{u.country || "—"}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black"
                            style={{ background: (u.package === "Glam Prime" || u.package === "prime") ? "rgba(147,51,234,0.15)" : "rgba(255,255,255,0.08)", color: (u.package === "Glam Prime" || u.package === "prime") ? GOLD : "rgba(255,255,255,0.5)" }}>
                            {u.package || "Standard"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black"
                            style={{ background: u.paymentStatus === "Paid" || u.payment_status === "Paid" ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.08)", color: u.paymentStatus === "Paid" || u.payment_status === "Paid" ? "#22c55e" : "rgba(255,255,255,0.5)" }}>
                            {(u.paymentStatus || u.payment_status || "Pending")}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-black" style={{ color: GOLD }}>
                          {u.currency || "NGN"} {u.amount?.toLocaleString?.() || "—"}
                        </td>
                        <td className="px-4 py-3" style={{ color: "rgba(255,255,255,0.3)" }}>
                          {u.createdAt ? fmt(typeof u.createdAt === "string" ? u.createdAt : u.createdAt.toISOString()) : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
