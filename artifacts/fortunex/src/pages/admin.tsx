import { useState, useEffect, useCallback, useRef } from "react";
import {
  Users, Mail, CheckCircle, Clock, Globe, Search, X, LogOut, RefreshCw,
  Send, Trash2, ChevronDown, BarChart3, Filter, AlertCircle, Eye, EyeOff,
  FileImage, ThumbsUp, ThumbsDown, Bell, Copy, Phone, UserCircle, Info,
  ClipboardList, Check,
} from "lucide-react";

const GOLD = "#C9A227";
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
  receiptSubmittedAt: string | null;
  verificationStatus: string | null;
  createdAt: string;
}

interface Stats { total: number; paid: number; pending: number; }

const TEMPLATES = [
  { id: "welcome",    label: "Welcome Email"    },
  { id: "reminder",   label: "Payment Reminder" },
  { id: "motivation", label: "Motivation Email" },
  { id: "custom",     label: "Custom Email"     },
];

/* ─── helpers ─── */
function username(email: string) { return email.split("@")[0]; }

function fmt(date: string) {
  return new Date(date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

/* ─── Login ─── */
function LoginScreen({ onLogin }: { onLogin: (s: string) => void }) {
  const [secret, setSecret] = useState("");
  const [show,   setShow]   = useState(false);
  const [error,  setError]  = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError("");
    try {
      const res = await fetch(`${API}/users?secret=${encodeURIComponent(secret)}`);
      if (res.status === 401) setError("Invalid admin secret. Please try again.");
      else onLogin(secret);
    } catch { setError("Connection failed."); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "#020617" }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: GOLD }}>
            <BarChart3 size={26} color="#0C0900" />
          </div>
          <h1 className="text-2xl font-black text-white">Admin Dashboard</h1>
          <p className="text-sm text-white/40 mt-1">Glamour Platform</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <input
              type={show ? "text" : "password"}
              placeholder="Enter admin secret key"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              className="w-full border rounded-xl px-4 py-3 pr-11 text-white text-sm placeholder-white/20 outline-none transition-all"
              style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}
              autoFocus
            />
            <button type="button" onClick={() => setShow(!show)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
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
            className="w-full py-3 font-bold text-sm rounded-xl transition-all disabled:opacity-40"
            style={{ background: GOLD, color: "#0C0900" }}>
            {loading ? "Verifying…" : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

/* ─── Email Composer ─── */
function EmailComposer({ secret, onClose }: { secret: string; onClose: () => void }) {
  const [target,     setTarget]     = useState<"all"|"pending"|"paid">("all");
  const [template,   setTemplate]   = useState("welcome");
  const [subject,    setSubject]    = useState("");
  const [customHtml, setCustomHtml] = useState("");
  const [sending,    setSending]    = useState(false);
  const [result,     setResult]     = useState<{ sent: number; failed: number } | null>(null);

  const handleSend = async () => {
    setSending(true); setResult(null);
    try {
      const body: Record<string, string> = { target };
      if (template === "custom") { body.subject = subject; body.html = customHtml; }
      else { body.template = template; body.subject = subject || "Message from Glamour"; }
      const res  = await fetch(`${API}/email/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-secret": secret },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      setResult({ sent: data.sent, failed: data.failed });
    } catch { setResult({ sent: 0, failed: -1 }); }
    finally { setSending(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-white/[0.08] overflow-hidden" style={{ background: "#0f172a" }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]">
          <div className="flex items-center gap-2">
            <Mail size={18} style={{ color: GOLD }} />
            <h2 className="font-bold text-white">Send Email Campaign</h2>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white transition-colors"><X size={18} /></button>
        </div>
        <div className="p-6 space-y-5">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-2 block">Send To</label>
            <div className="flex gap-2">
              {(["all","pending","paid"] as const).map((t) => (
                <button key={t} onClick={() => setTarget(t)}
                  className="flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all"
                  style={{
                    background: target === t ? GOLD : "rgba(255,255,255,0.05)",
                    color:      target === t ? "#0C0900" : "rgba(255,255,255,0.5)",
                    border:     target === t ? "none" : "1px solid rgba(255,255,255,0.08)",
                  }}>
                  {t === "all" ? "All Users" : t === "pending" ? "Pending" : "Paid"}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-2 block">Template</label>
            <select value={template} onChange={(e) => setTemplate(e.target.value)}
              className="w-full border rounded-xl px-4 py-3 text-white text-sm outline-none transition-all"
              style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.08)" }}>
              {TEMPLATES.map((t) => (
                <option key={t.id} value={t.id} style={{ background: "#0f172a" }}>{t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-2 block">Subject Line</label>
            <input type="text" placeholder="Email subject (optional)" value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full border rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 outline-none transition-all"
              style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.08)" }} />
          </div>
          {template === "custom" && (
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-2 block">HTML Content</label>
              <textarea placeholder="Paste your HTML…" value={customHtml} onChange={(e) => setCustomHtml(e.target.value)}
                rows={5} className="w-full border rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 outline-none resize-none font-mono transition-all"
                style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.08)" }} />
            </div>
          )}
          {result && (
            <div className="rounded-xl px-4 py-3 text-sm" style={{
              background: result.failed === -1 ? "rgba(239,68,68,0.1)" : "rgba(34,197,94,0.1)",
              border:     `1px solid ${result.failed === -1 ? "rgba(239,68,68,0.3)" : "rgba(34,197,94,0.3)"}`,
              color:      result.failed === -1 ? "#f87171" : "#86efac",
            }}>
              {result.failed === -1
                ? "Send failed. Check your API key."
                : `Sent ${result.sent} email(s). ${result.failed > 0 ? `${result.failed} failed.` : ""}`}
            </div>
          )}
          <div className="flex gap-3 pt-1">
            <button onClick={onClose}
              className="flex-1 py-3 rounded-xl text-sm font-bold border text-white/50 hover:text-white transition-all"
              style={{ borderColor: "rgba(255,255,255,0.08)" }}>
              Cancel
            </button>
            <button onClick={handleSend} disabled={sending || (template === "custom" && !customHtml)}
              className="flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-40"
              style={{ background: GOLD, color: "#0C0900" }}>
              {sending ? <RefreshCw size={14} className="animate-spin" /> : <><Send size={14} /> Send</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── User Detail Modal ─── */
function UserDetailModal({ user, onClose, onDelete, onStatusToggle, onReceipt, onReview, updatingId, deletingId, reviewingId }: {
  user: User;
  onClose: () => void;
  onDelete: (id: string) => void;
  onStatusToggle: (user: User) => void;
  onReceipt: (user: User) => void;
  onReview: (user: User, action: "accept"|"reject") => void;
  updatingId: string | null;
  deletingId: string | null;
  reviewingId: string | null;
}) {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  const hasReceipt = user.verificationStatus === "receipt_submitted";

  const rows = [
    { label: "Full Name",   value: user.fullName  },
    { label: "Username",    value: username(user.email) },
    { label: "Email",       value: user.email     },
    { label: "Phone",       value: user.phone     },
    { label: "Country",     value: user.country   },
    { label: "Currency",    value: user.currency  },
    { label: "Amount Due",  value: `${user.currency} ${user.amount.toLocaleString()}` },
    { label: "Package",     value: user.package   },
    { label: "Status",      value: user.paymentStatus },
    { label: "User Key",    value: user.userKey || "Not assigned" },
    { label: "Registered",  value: fmt(user.createdAt) },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl overflow-hidden border border-white/[0.1] max-h-[90vh] overflow-y-auto"
        style={{ background: "#0f172a" }} onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08]"
          style={{ background: "#0b1220" }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-black flex-shrink-0"
              style={{ background: "rgba(201,162,39,0.15)", color: GOLD }}>
              {user.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-white text-sm">{user.fullName}</p>
              <p className="text-[10px] text-white/35">@{username(user.email)}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white transition-colors"><X size={18} /></button>
        </div>

        {/* Status badge */}
        <div className="px-5 py-3 flex items-center gap-2 border-b border-white/[0.06]">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
            style={{
              background: user.paymentStatus === "Paid" ? "rgba(34,197,94,0.12)" : "rgba(234,179,8,0.12)",
              color:      user.paymentStatus === "Paid" ? "#86efac" : "#fde047",
              border:     `1px solid ${user.paymentStatus === "Paid" ? "rgba(34,197,94,0.25)" : "rgba(234,179,8,0.25)"}`,
            }}>
            {user.paymentStatus === "Paid" ? <CheckCircle size={10} /> : <Clock size={10} />}
            {user.paymentStatus}
          </span>
          {hasReceipt && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
              style={{ background: "rgba(96,165,250,0.12)", color: "#93c5fd", border: "1px solid rgba(96,165,250,0.25)" }}>
              <FileImage size={10} /> Receipt Submitted
            </span>
          )}
        </div>

        {/* Info rows */}
        <div className="p-5">
          <div className="rounded-xl overflow-hidden border border-white/[0.07] mb-4">
            {rows.map((r, i) => (
              <div key={r.label}
                className="flex items-center justify-between px-4 py-2.5 text-sm"
                style={{ background: i % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent", borderBottom: i < rows.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
                <span className="text-white/35 text-xs w-28 flex-shrink-0">{r.label}</span>
                <span className="text-white/85 text-xs font-medium text-right break-all" style={r.label === "User Key" && user.userKey ? { color: GOLD } : undefined}>{r.value}</span>
              </div>
            ))}
          </div>

          {/* Copy Actions */}
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/25 mb-3">Quick Copy</p>
          <div className="grid grid-cols-3 gap-2 mb-5">
            {[
              { key: "phone", label: "Phone",        icon: Phone,         text: user.phone },
              { key: "email", label: "Email",         icon: Mail,          text: user.email },
              { key: "all",   label: "Full Details",  icon: ClipboardList, text:
                  `Name: ${user.fullName}\nUsername: @${username(user.email)}\nEmail: ${user.email}\nPhone: ${user.phone}\nCountry: ${user.country}\nAmount: ${user.currency} ${user.amount.toLocaleString()}\nStatus: ${user.paymentStatus}\nUser Key: ${user.userKey || "N/A"}\nRegistered: ${fmt(user.createdAt)}`,
              },
            ].map(({ key, label, icon: Icon, text }) => (
              <button key={key} onClick={() => copy(text, key)}
                className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl text-xs font-semibold transition-all hover:scale-105 active:scale-95"
                style={{
                  background: copied === key ? "rgba(34,197,94,0.12)" : "rgba(255,255,255,0.04)",
                  border:     `1px solid ${copied === key ? "rgba(34,197,94,0.3)" : "rgba(255,255,255,0.08)"}`,
                  color:      copied === key ? "#86efac" : "rgba(255,255,255,0.6)",
                }}>
                {copied === key ? <Check size={14} /> : <Icon size={14} />}
                {copied === key ? "Copied!" : label}
              </button>
            ))}
          </div>

          {/* Receipt actions */}
          {hasReceipt && (
            <>
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/25 mb-3">Receipt Review</p>
              <div className="flex gap-2 mb-4">
                <button onClick={() => onReceipt(user)}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                  style={{ background: "rgba(96,165,250,0.1)", color: "#93c5fd", border: "1px solid rgba(96,165,250,0.25)" }}>
                  <FileImage size={13} /> View Receipt
                </button>
                <button onClick={() => onReview(user, "accept")} disabled={reviewingId === user.id}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all disabled:opacity-40"
                  style={{ background: "#22c55e", color: "#fff" }}>
                  {reviewingId === user.id ? <RefreshCw size={12} className="animate-spin" /> : <ThumbsUp size={12} />} Accept
                </button>
                <button onClick={() => onReview(user, "reject")} disabled={reviewingId === user.id}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-40">
                  <ThumbsDown size={12} /> Reject
                </button>
              </div>
            </>
          )}

          {/* Footer actions */}
          <div className="flex gap-2">
            <button onClick={() => onStatusToggle(user)} disabled={updatingId === user.id}
              className="flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all disabled:opacity-40"
              style={{ background: "rgba(201,162,39,0.12)", color: GOLD, border: "1px solid rgba(201,162,39,0.2)" }}>
              {updatingId === user.id ? <RefreshCw size={12} className="animate-spin" /> : null}
              Toggle Status
            </button>
            <button onClick={() => { if (confirm(`Delete ${user.fullName}?`)) { onDelete(user.id); onClose(); } }}
              disabled={deletingId === user.id}
              className="py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 text-red-400 hover:bg-red-500/10 border border-red-500/20 transition-all disabled:opacity-40">
              {deletingId === user.id ? <RefreshCw size={12} className="animate-spin" /> : <Trash2 size={13} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Dashboard ─── */
export default function Admin() {
  const [secret,       setSecret]       = useState<string | null>(() => sessionStorage.getItem("admin_secret"));
  const [users,        setUsers]        = useState<User[]>([]);
  const [stats,        setStats]        = useState<Stats>({ total: 0, paid: 0, pending: 0 });
  const [loading,      setLoading]      = useState(false);
  const [search,       setSearch]       = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | "Pending" | "Paid">("");
  const [countryFilter,setCountryFilter]= useState("");
  const [countries,    setCountries]    = useState<string[]>([]);
  const [showEmailer,  setShowEmailer]  = useState(false);
  const [deletingId,   setDeletingId]   = useState<string | null>(null);
  const [updatingId,   setUpdatingId]   = useState<string | null>(null);
  const [reviewingId,  setReviewingId]  = useState<string | null>(null);
  const [error,        setError]        = useState("");
  const [receiptModal, setReceiptModal] = useState<User | null>(null);
  const [detailUser,   setDetailUser]   = useState<User | null>(null);
  const [copiedCell,   setCopiedCell]   = useState<string | null>(null);

  const headers = { "x-admin-secret": secret || "" };

  const fetchUsers = useCallback(async () => {
    if (!secret) return;
    setLoading(true); setError("");
    try {
      const params = new URLSearchParams();
      if (statusFilter)  params.set("status",  statusFilter);
      if (countryFilter) params.set("country", countryFilter);
      if (search)        params.set("search",  search);
      const res  = await fetch(`${API}/users?${params}`, { headers });
      if (res.status === 401) { setSecret(null); sessionStorage.removeItem("admin_secret"); return; }
      const data = await res.json();
      setUsers(data.users || []);
      setStats(data.stats || { total: 0, paid: 0, pending: 0 });
    } catch { setError("Failed to load users."); }
    finally  { setLoading(false); }
  }, [secret, statusFilter, countryFilter, search]);

  const fetchCountries = useCallback(async () => {
    if (!secret) return;
    try {
      const res  = await fetch(`${API}/users/countries`, { headers });
      const data = await res.json();
      setCountries(data.countries || []);
    } catch {}
  }, [secret]);

  useEffect(() => { fetchUsers(); fetchCountries(); }, [fetchUsers, fetchCountries]);

  const handleLogin  = (s: string) => { sessionStorage.setItem("admin_secret", s); setSecret(s); };
  const handleLogout = ()           => { sessionStorage.removeItem("admin_secret");  setSecret(null); };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await fetch(`${API}/users/${id}`, { method: "DELETE", headers });
      setUsers((p) => p.filter((u) => u.id !== id));
      setStats((p) => ({ ...p, total: p.total - 1 }));
    } catch {} finally { setDeletingId(null); }
  };

  const handleStatusToggle = async (user: User) => {
    const next = user.paymentStatus === "Pending" ? "Paid" : "Pending";
    setUpdatingId(user.id);
    try {
      const res  = await fetch(`${API}/users/${user.id}/status`, {
        method: "PATCH", headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus: next }),
      });
      const data = await res.json();
      if (data.success) {
        setUsers((p) => p.map((u) => (u.id === user.id ? { ...u, ...data.user } : u)));
        setStats((p) => ({ ...p, paid: next === "Paid" ? p.paid + 1 : p.paid - 1, pending: next === "Pending" ? p.pending + 1 : p.pending - 1 }));
      }
    } catch {} finally { setUpdatingId(null); }
  };

  const handleReview = async (user: User, action: "accept" | "reject") => {
    setReviewingId(user.id);
    try {
      const res  = await fetch(`${API}/users/${user.id}/review`, {
        method: "PATCH", headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (data.success) {
        setUsers((p) => p.map((u) => (u.id === user.id ? { ...u, ...data.user } : u)));
        if (action === "accept") setStats((p) => ({ ...p, paid: p.paid + 1, pending: Math.max(0, p.pending - 1) }));
        setReceiptModal(null);
        setDetailUser((prev) => prev?.id === user.id ? { ...prev, ...data.user } : prev);
      }
    } catch {} finally { setReviewingId(null); }
  };

  const copyCell = (text: string, key: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedCell(key);
      setTimeout(() => setCopiedCell(null), 2000);
    });
  };

  if (!secret) return <LoginScreen onLogin={handleLogin} />;

  const receiptPending = users.filter((u) => u.verificationStatus === "receipt_submitted").length;

  return (
    <div className="min-h-screen text-white font-sans" style={{ background: "#020617" }}>

      {/* ── Modals ── */}
      {showEmailer && <EmailComposer secret={secret} onClose={() => setShowEmailer(false)} />}

      {/* Receipt Viewer */}
      {receiptModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl overflow-hidden border border-white/[0.1]" style={{ background: "#0f172a" }}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08]" style={{ background: "#0b1220" }}>
              <div>
                <h3 className="font-bold text-white text-sm">Payment Receipt</h3>
                <p className="text-[10px] text-white/35 mt-0.5">{receiptModal.fullName} · {receiptModal.email}</p>
              </div>
              <button onClick={() => setReceiptModal(null)} className="text-white/30 hover:text-white"><X size={18} /></button>
            </div>
            <div className="p-5">
              {receiptModal.receiptUrl?.startsWith("data:image") ? (
                <img src={receiptModal.receiptUrl} alt="Receipt" className="w-full rounded-xl max-h-80 object-contain" style={{ background: "rgba(0,0,0,0.3)" }} />
              ) : (
                <div className="flex flex-col items-center py-10 text-white/40">
                  <FileImage size={40} className="mb-3" />
                  <p className="text-sm">PDF — cannot preview inline</p>
                </div>
              )}
              {receiptModal.receiptNote && (
                <div className="mt-4 p-3 rounded-xl border border-white/[0.07]" style={{ background: "rgba(255,255,255,0.04)" }}>
                  <p className="text-[10px] text-white/30 mb-1 uppercase tracking-widest">User Note</p>
                  <p className="text-sm text-white/70 italic">"{receiptModal.receiptNote}"</p>
                </div>
              )}
              <div className="flex gap-3 mt-5">
                <button onClick={() => handleReview(receiptModal, "reject")} disabled={reviewingId === receiptModal.id}
                  className="flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-40">
                  {reviewingId === receiptModal.id ? <RefreshCw size={14} className="animate-spin" /> : <ThumbsDown size={14} />} Reject
                </button>
                <button onClick={() => handleReview(receiptModal, "accept")} disabled={reviewingId === receiptModal.id}
                  className="flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-40"
                  style={{ background: "#22c55e", color: "#fff" }}>
                  {reviewingId === receiptModal.id ? <RefreshCw size={14} className="animate-spin" /> : <ThumbsUp size={14} />} Accept & Activate
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User Detail */}
      {detailUser && (
        <UserDetailModal
          user={detailUser}
          onClose={() => setDetailUser(null)}
          onDelete={handleDelete}
          onStatusToggle={handleStatusToggle}
          onReceipt={(u) => { setReceiptModal(u); setDetailUser(null); }}
          onReview={handleReview}
          updatingId={updatingId}
          deletingId={deletingId}
          reviewingId={reviewingId}
        />
      )}

      {/* ── Header ── */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07]"
        style={{ background: "rgba(2,6,23,0.95)", backdropFilter: "blur(16px)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: GOLD }}>
              <BarChart3 size={16} color="#0C0900" />
            </div>
            <div>
              <h1 className="font-black text-sm text-white leading-none">Admin Dashboard</h1>
              <p className="text-[10px] text-white/35">Glamour Platform</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowEmailer(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
              style={{ background: "rgba(201,162,39,0.12)", color: GOLD, border: `1px solid rgba(201,162,39,0.2)` }}>
              <Mail size={13} /> Email Campaign
            </button>
            <button onClick={fetchUsers} className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/[0.06] transition-all" title="Refresh">
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            </button>
            <button onClick={handleLogout} className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all" title="Log out">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Total Registered", value: stats.total,      icon: Users,       color: "#6366f1" },
            { label: "Paid Members",     value: stats.paid,       icon: CheckCircle, color: "#22c55e" },
            { label: "Pending Payment",  value: stats.pending,    icon: Clock,       color: GOLD      },
            { label: "Receipts Pending", value: receiptPending,   icon: Bell,        color: "#60a5fa" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="rounded-2xl p-4 border border-white/[0.06] relative overflow-hidden"
              style={{ background: "rgba(255,255,255,0.025)" }}>
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/30">{label}</p>
                <div className="p-1.5 rounded-lg" style={{ background: `${color}18` }}>
                  <Icon size={14} style={{ color }} />
                </div>
              </div>
              <p className="text-3xl font-black" style={{ color }}>{value}</p>
              {label === "Receipts Pending" && value > 0 && (
                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
              )}
            </div>
          ))}
        </div>

        {/* ── Filters ── */}
        <div className="flex flex-wrap gap-3 mb-5">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
            <input type="text" placeholder="Search by name, email or phone…" value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-white/20 outline-none transition-all"
              style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.07)" }} />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60">
                <X size={13} />
              </button>
            )}
          </div>
          <div className="relative">
            <Filter size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)}
              className="border rounded-xl pl-9 pr-8 py-2.5 text-sm text-white outline-none appearance-none transition-all"
              style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.07)" }}>
              <option value="" style={{ background: "#0f172a" }}>All Status</option>
              <option value="Pending" style={{ background: "#0f172a" }}>Pending</option>
              <option value="Paid"    style={{ background: "#0f172a" }}>Paid</option>
            </select>
            <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
          </div>
          {countries.length > 0 && (
            <div className="relative">
              <Globe size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
              <select value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)}
                className="border rounded-xl pl-9 pr-8 py-2.5 text-sm text-white outline-none appearance-none transition-all"
                style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.07)" }}>
                <option value="" style={{ background: "#0f172a" }}>All Countries</option>
                {countries.map((c) => <option key={c} value={c} style={{ background: "#0f172a" }}>{c}</option>)}
              </select>
              <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
            </div>
          )}
          <button onClick={() => setShowEmailer(true)}
            className="sm:hidden flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold"
            style={{ background: "rgba(201,162,39,0.12)", color: GOLD, border: `1px solid rgba(201,162,39,0.2)` }}>
            <Mail size={13} /> Email
          </button>
        </div>

        {/* ── Error ── */}
        {error && (
          <div className="flex items-center gap-2 text-red-400 text-sm rounded-xl px-4 py-3 mb-4"
            style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
            <AlertCircle size={15} /> {error}
          </div>
        )}

        {/* ── Table ── */}
        <div className="rounded-2xl border border-white/[0.06] overflow-hidden" style={{ background: "rgba(255,255,255,0.02)" }}>
          {loading && users.length === 0 ? (
            <div className="flex items-center justify-center py-20">
              <RefreshCw size={24} className="animate-spin text-white/20" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-20 text-white/30">
              <Users size={36} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">No users found</p>
              {(statusFilter || countryFilter || search) && (
                <button onClick={() => { setStatusFilter(""); setCountryFilter(""); setSearch(""); }}
                  className="mt-2 text-xs hover:opacity-80 transition-opacity" style={{ color: GOLD }}>
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[900px]">
                <thead>
                  <tr className="border-b border-white/[0.06]" style={{ background: "rgba(255,255,255,0.02)" }}>
                    {[
                      "Full Name", "Username", "Email", "Phone Number",
                      "Payment Status", "Date Registered", "Actions",
                    ].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-white/25 whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => {
                    const hasReceipt = user.verificationStatus === "receipt_submitted";
                    const isRejected = user.verificationStatus === "rejected";
                    const rowKey     = user.id;
                    return (
                      <tr key={user.id}
                        className="border-b border-white/[0.04] transition-colors group"
                        style={{
                          background: hasReceipt ? "rgba(96,165,250,0.03)" : undefined,
                        }}
                        onMouseEnter={(e) => { if (!hasReceipt) e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = hasReceipt ? "rgba(96,165,250,0.03)" : ""; }}>

                        {/* Full Name */}
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-black"
                              style={{ background: "rgba(201,162,39,0.12)", color: GOLD }}>
                              {user.fullName.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-white text-xs leading-none mb-0.5">{user.fullName}</p>
                              <p className="text-white/30 text-[10px]">{user.country}</p>
                            </div>
                          </div>
                        </td>

                        {/* Username */}
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="text-xs font-mono" style={{ color: GOLD }}>@{username(user.email)}</span>
                        </td>

                        {/* Email */}
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span className="text-white/60 text-xs">{user.email}</span>
                            <button onClick={() => copyCell(user.email, `email-${rowKey}`)}
                              className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-white/30 hover:text-white/70 transition-all"
                              title="Copy email">
                              {copiedCell === `email-${rowKey}` ? <Check size={11} className="text-green-400" /> : <Copy size={11} />}
                            </button>
                          </div>
                        </td>

                        {/* Phone */}
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span className="text-white/60 text-xs">{user.phone}</span>
                            <button onClick={() => copyCell(user.phone, `phone-${rowKey}`)}
                              className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-white/30 hover:text-white/70 transition-all"
                              title="Copy phone">
                              {copiedCell === `phone-${rowKey}` ? <Check size={11} className="text-green-400" /> : <Copy size={11} />}
                            </button>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex flex-col gap-1">
                            <button onClick={() => handleStatusToggle(user)} disabled={updatingId === user.id}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all hover:scale-105 w-fit"
                              style={{
                                background: user.paymentStatus === "Paid" ? "rgba(34,197,94,0.12)" : "rgba(234,179,8,0.12)",
                                color:      user.paymentStatus === "Paid" ? "#86efac" : "#fde047",
                                border:     `1px solid ${user.paymentStatus === "Paid" ? "rgba(34,197,94,0.25)" : "rgba(234,179,8,0.25)"}`,
                              }}
                              title="Click to toggle">
                              {updatingId === user.id
                                ? <RefreshCw size={9} className="animate-spin" />
                                : user.paymentStatus === "Paid" ? <CheckCircle size={9} /> : <Clock size={9} />}
                              {user.paymentStatus}
                            </button>
                            {hasReceipt && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold w-fit"
                                style={{ background: "rgba(96,165,250,0.12)", color: "#93c5fd", border: "1px solid rgba(96,165,250,0.2)" }}>
                                <FileImage size={8} /> Receipt
                              </span>
                            )}
                            {isRejected && (
                              <span className="text-[9px] text-red-400/70 px-1">Rejected</span>
                            )}
                          </div>
                        </td>

                        {/* Date */}
                        <td className="px-4 py-3 text-white/40 text-xs whitespace-nowrap">{fmt(user.createdAt)}</td>

                        {/* Actions */}
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-1">

                            {/* View Details */}
                            <button onClick={() => setDetailUser(user)}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-semibold transition-all hover:scale-105"
                              style={{ background: "rgba(99,102,241,0.12)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.2)" }}
                              title="View details">
                              <Info size={11} /> Details
                            </button>

                            {/* Copy Phone */}
                            <button onClick={() => copyCell(user.phone, `cp-${rowKey}`)}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-semibold transition-all hover:scale-105"
                              style={{
                                background: copiedCell === `cp-${rowKey}` ? "rgba(34,197,94,0.12)" : "rgba(255,255,255,0.05)",
                                color:      copiedCell === `cp-${rowKey}` ? "#86efac" : "rgba(255,255,255,0.45)",
                                border:     `1px solid ${copiedCell === `cp-${rowKey}` ? "rgba(34,197,94,0.25)" : "rgba(255,255,255,0.08)"}`,
                              }}
                              title="Copy phone">
                              {copiedCell === `cp-${rowKey}` ? <Check size={11} /> : <Phone size={11} />}
                            </button>

                            {/* Copy Email */}
                            <button onClick={() => copyCell(user.email, `ce-${rowKey}`)}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-semibold transition-all hover:scale-105"
                              style={{
                                background: copiedCell === `ce-${rowKey}` ? "rgba(34,197,94,0.12)" : "rgba(255,255,255,0.05)",
                                color:      copiedCell === `ce-${rowKey}` ? "#86efac" : "rgba(255,255,255,0.45)",
                                border:     `1px solid ${copiedCell === `ce-${rowKey}` ? "rgba(34,197,94,0.25)" : "rgba(255,255,255,0.08)"}`,
                              }}
                              title="Copy email">
                              {copiedCell === `ce-${rowKey}` ? <Check size={11} /> : <Mail size={11} />}
                            </button>

                            {/* Copy All */}
                            <button onClick={() => copyCell(
                              `Name: ${user.fullName}\nUsername: @${username(user.email)}\nEmail: ${user.email}\nPhone: ${user.phone}\nCountry: ${user.country}\nAmount: ${user.currency} ${user.amount.toLocaleString()}\nStatus: ${user.paymentStatus}\nUser Key: ${user.userKey || "N/A"}\nRegistered: ${fmt(user.createdAt)}`,
                              `ca-${rowKey}`
                            )}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-semibold transition-all hover:scale-105"
                              style={{
                                background: copiedCell === `ca-${rowKey}` ? "rgba(34,197,94,0.12)" : "rgba(201,162,39,0.08)",
                                color:      copiedCell === `ca-${rowKey}` ? "#86efac" : GOLD,
                                border:     `1px solid ${copiedCell === `ca-${rowKey}` ? "rgba(34,197,94,0.25)" : "rgba(201,162,39,0.2)"}`,
                              }}
                              title="Copy full details">
                              {copiedCell === `ca-${rowKey}` ? <Check size={11} /> : <ClipboardList size={11} />}
                            </button>

                            {/* Receipt actions */}
                            {hasReceipt && (
                              <>
                                <button onClick={() => setReceiptModal(user)}
                                  className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-[10px] font-semibold transition-all hover:scale-105"
                                  style={{ background: "rgba(96,165,250,0.12)", color: "#93c5fd", border: "1px solid rgba(96,165,250,0.25)" }}
                                  title="View receipt">
                                  <FileImage size={11} />
                                </button>
                                <button onClick={() => handleReview(user, "accept")} disabled={reviewingId === user.id}
                                  className="p-1.5 rounded-lg text-green-400 hover:bg-green-500/10 transition-all disabled:opacity-40"
                                  title="Accept">
                                  {reviewingId === user.id ? <RefreshCw size={11} className="animate-spin" /> : <ThumbsUp size={11} />}
                                </button>
                                <button onClick={() => handleReview(user, "reject")} disabled={reviewingId === user.id}
                                  className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-40"
                                  title="Reject">
                                  <ThumbsDown size={11} />
                                </button>
                              </>
                            )}

                            {/* Delete */}
                            <button onClick={() => { if (confirm(`Delete ${user.fullName}?`)) handleDelete(user.id); }}
                              disabled={deletingId === user.id}
                              className="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-40"
                              title="Delete user">
                              {deletingId === user.id ? <RefreshCw size={12} className="animate-spin" /> : <Trash2 size={12} />}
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

          {/* Table footer */}
          {users.length > 0 && (
            <div className="px-4 py-3 border-t border-white/[0.05] flex items-center justify-between"
              style={{ background: "rgba(255,255,255,0.01)" }}>
              <p className="text-xs text-white/30">
                Showing <span className="text-white/55 font-semibold">{users.length}</span> of{" "}
                <span className="text-white/55 font-semibold">{stats.total}</span> users
              </p>
              <div className="flex items-center gap-4 text-[10px] text-white/25">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-400/60" /> Paid</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-yellow-400/60" /> Pending</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-400/60" /> Receipt</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
