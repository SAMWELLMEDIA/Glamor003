import { useState, useEffect, useCallback } from "react";
import {
  Users, Mail, CheckCircle, Clock, Globe, Search, X, LogOut, RefreshCw,
  Send, Trash2, ChevronDown, BarChart3, Filter, AlertCircle, Eye, EyeOff,
  FileImage, ThumbsUp, ThumbsDown, Bell,
} from "lucide-react";

const GOLD = "#C9A227";

const API = `${import.meta.env.BASE_URL}api/admin`;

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

interface Stats {
  total: number;
  paid: number;
  pending: number;
}

const TEMPLATES = [
  { id: "welcome", label: "Welcome Email" },
  { id: "reminder", label: "Payment Reminder" },
  { id: "motivation", label: "Motivation Email" },
  { id: "custom", label: "Custom Email" },
];

/* ─── Login screen ─── */
function LoginScreen({ onLogin }: { onLogin: (secret: string) => void }) {
  const [secret, setSecret] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/users?secret=${encodeURIComponent(secret)}`);
      if (res.status === 401) {
        setError("Invalid admin secret. Please try again.");
      } else {
        onLogin(secret);
      }
    } catch {
      setError("Connection failed. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0C0900] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: GOLD }}
          >
            <BarChart3 size={26} color="#0C0900" />
          </div>
          <h1 className="text-2xl font-black text-white">Admin Dashboard</h1>
          <p className="text-sm text-white/40 mt-1">FortuneX / Glamour Platform</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-1.5 block">
              Admin Secret
            </label>
            <div className="relative">
              <input
                type={show ? "text" : "password"}
                placeholder="Enter admin secret key"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 pr-11 text-white text-sm placeholder-white/20 outline-none focus:border-yellow-500/50 focus:bg-white/[0.07] transition-all"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition-colors"
              >
                {show ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>
          {error && (
            <div className="flex items-center gap-2 text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              <AlertCircle size={13} />
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={loading || !secret}
            className="w-full py-3 font-bold text-sm rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: GOLD, color: "#0C0900" }}
          >
            {loading ? "Verifying…" : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

/* ─── Email Composer ─── */
function EmailComposer({
  secret,
  onClose,
}: {
  secret: string;
  onClose: () => void;
}) {
  const [target, setTarget] = useState<"all" | "pending" | "paid">("all");
  const [template, setTemplate] = useState("welcome");
  const [subject, setSubject] = useState("");
  const [customHtml, setCustomHtml] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ sent: number; failed: number } | null>(null);

  const handleSend = async () => {
    setSending(true);
    setResult(null);
    try {
      const body: Record<string, string> = { target };
      if (template === "custom") {
        body.subject = subject;
        body.html = customHtml;
      } else {
        body.template = template;
        body.subject = subject || `Message from FortuneX`;
      }
      const res = await fetch(`${API}/email/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-secret": secret },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      setResult({ sent: data.sent, failed: data.failed });
    } catch {
      setResult({ sent: 0, failed: -1 });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm">
      <div
        className="w-full max-w-lg rounded-2xl border border-white/[0.08] overflow-hidden"
        style={{ background: "#130f02" }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]">
          <div className="flex items-center gap-2">
            <Mail size={18} style={{ color: GOLD }} />
            <h2 className="font-bold text-white">Send Email Campaign</h2>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="p-6 space-y-5">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-2 block">
              Send To
            </label>
            <div className="flex gap-2">
              {(["all", "pending", "paid"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTarget(t)}
                  className="flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all"
                  style={{
                    background: target === t ? GOLD : "rgba(255,255,255,0.05)",
                    color: target === t ? "#0C0900" : "rgba(255,255,255,0.5)",
                    border: target === t ? "none" : "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  {t === "all" ? "All Users" : t === "pending" ? "Pending" : "Paid"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-2 block">
              Template
            </label>
            <select
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-yellow-500/50 transition-all"
            >
              {TEMPLATES.map((t) => (
                <option key={t.id} value={t.id} style={{ background: "#130f02" }}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-2 block">
              Subject Line
            </label>
            <input
              type="text"
              placeholder="Email subject (optional)"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-yellow-500/50 transition-all"
            />
          </div>

          {template === "custom" && (
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-2 block">
                Email HTML Content
              </label>
              <textarea
                placeholder="Paste your HTML email content here..."
                value={customHtml}
                onChange={(e) => setCustomHtml(e.target.value)}
                rows={6}
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-yellow-500/50 transition-all resize-none font-mono"
              />
            </div>
          )}

          {result && (
            <div
              className="rounded-xl px-4 py-3 text-sm"
              style={{
                background: result.failed === -1 ? "rgba(239,68,68,0.1)" : "rgba(34,197,94,0.1)",
                border: `1px solid ${result.failed === -1 ? "rgba(239,68,68,0.3)" : "rgba(34,197,94,0.3)"}`,
                color: result.failed === -1 ? "#f87171" : "#86efac",
              }}
            >
              {result.failed === -1
                ? "Failed to send. Please check your SMTP configuration."
                : `Sent ${result.sent} email(s) successfully. ${result.failed > 0 ? `${result.failed} failed.` : ""}`}
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-xl text-sm font-bold border border-white/[0.08] text-white/50 hover:text-white hover:border-white/20 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSend}
              disabled={sending || (template === "custom" && !customHtml)}
              className="flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-40"
              style={{ background: GOLD, color: "#0C0900" }}
            >
              {sending ? (
                <RefreshCw size={14} className="animate-spin" />
              ) : (
                <>
                  <Send size={14} /> Send Campaign
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Admin Dashboard ─── */
export default function Admin() {
  const [secret, setSecret] = useState<string | null>(() => sessionStorage.getItem("admin_secret"));
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, paid: 0, pending: 0 });
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | "Pending" | "Paid">("");
  const [countryFilter, setCountryFilter] = useState("");
  const [countries, setCountries] = useState<string[]>([]);
  const [showEmailer, setShowEmailer] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [receiptModal, setReceiptModal] = useState<User | null>(null);
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const headers = { "x-admin-secret": secret || "" };

  const fetchUsers = useCallback(async () => {
    if (!secret) return;
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      if (countryFilter) params.set("country", countryFilter);
      if (search) params.set("search", search);
      const res = await fetch(`${API}/users?${params}`, { headers });
      if (res.status === 401) { setSecret(null); sessionStorage.removeItem("admin_secret"); return; }
      const data = await res.json();
      setUsers(data.users || []);
      setStats(data.stats || { total: 0, paid: 0, pending: 0 });
    } catch {
      setError("Failed to load users. Check backend connection.");
    } finally {
      setLoading(false);
    }
  }, [secret, statusFilter, countryFilter, search]);

  const fetchCountries = useCallback(async () => {
    if (!secret) return;
    try {
      const res = await fetch(`${API}/users/countries`, { headers });
      const data = await res.json();
      setCountries(data.countries || []);
    } catch {}
  }, [secret]);

  useEffect(() => {
    fetchUsers();
    fetchCountries();
  }, [fetchUsers, fetchCountries]);

  const handleLogin = (s: string) => {
    sessionStorage.setItem("admin_secret", s);
    setSecret(s);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("admin_secret");
    setSecret(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    setDeletingId(id);
    try {
      await fetch(`${API}/users/${id}`, { method: "DELETE", headers });
      setUsers((prev) => prev.filter((u) => u.id !== id));
      setStats((prev) => ({ ...prev, total: prev.total - 1 }));
    } catch {}
    setDeletingId(null);
  };

  const handleStatusToggle = async (user: User) => {
    const newStatus = user.paymentStatus === "Pending" ? "Paid" : "Pending";
    setUpdatingId(user.id);
    try {
      const res = await fetch(`${API}/users/${user.id}/status`, {
        method: "PATCH",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, ...data.user } : u)));
        setStats((prev) => ({
          ...prev,
          paid: newStatus === "Paid" ? prev.paid + 1 : prev.paid - 1,
          pending: newStatus === "Pending" ? prev.pending + 1 : prev.pending - 1,
        }));
      }
    } catch {}
    setUpdatingId(null);
  };

  const handleReview = async (user: User, action: "accept" | "reject") => {
    setReviewingId(user.id);
    try {
      const res = await fetch(`${API}/users/${user.id}/review`, {
        method: "PATCH",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (data.success) {
        setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, ...data.user } : u)));
        if (action === "accept") {
          setStats((prev) => ({ ...prev, paid: prev.paid + 1, pending: Math.max(0, prev.pending - 1) }));
        }
        setReceiptModal(null);
      }
    } catch {}
    setReviewingId(null);
  };

  if (!secret) return <LoginScreen onLogin={handleLogin} />;

  const receiptPending = users.filter((u) => u.verificationStatus === "receipt_submitted").length;

  return (
    <div className="min-h-screen bg-[#0C0900] text-white font-sans">
      {showEmailer && secret && (
        <EmailComposer secret={secret} onClose={() => setShowEmailer(false)} />
      )}

      {/* Receipt Viewer Modal */}
      {receiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl overflow-hidden border border-white/[0.1]" style={{ background: "#130f02" }}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08]">
              <div>
                <h3 className="font-bold text-white text-sm">Payment Receipt</h3>
                <p className="text-[10px] text-white/35 mt-0.5">{receiptModal.fullName} · {receiptModal.email}</p>
              </div>
              <button onClick={() => setReceiptModal(null)} className="text-white/30 hover:text-white transition-colors"><X size={18} /></button>
            </div>
            <div className="p-5">
              {receiptModal.receiptUrl && receiptModal.receiptUrl.startsWith("data:image") ? (
                <img src={receiptModal.receiptUrl} alt="Receipt" className="w-full rounded-xl max-h-80 object-contain bg-black/30" />
              ) : (
                <div className="flex flex-col items-center py-10 text-white/40">
                  <FileImage size={40} className="mb-3" />
                  <p className="text-sm">PDF receipt — cannot preview</p>
                </div>
              )}
              {receiptModal.receiptNote && (
                <div className="mt-4 p-3 rounded-xl bg-white/[0.04] border border-white/[0.07]">
                  <p className="text-[10px] text-white/30 mb-1 uppercase tracking-widest">User Note</p>
                  <p className="text-sm text-white/70 italic">"{receiptModal.receiptNote}"</p>
                </div>
              )}
              <div className="flex gap-3 mt-5">
                <button
                  onClick={() => handleReview(receiptModal, "reject")}
                  disabled={reviewingId === receiptModal.id}
                  className="flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-40"
                >
                  {reviewingId === receiptModal.id ? <RefreshCw size={14} className="animate-spin" /> : <ThumbsDown size={14} />}
                  Reject
                </button>
                <button
                  onClick={() => handleReview(receiptModal, "accept")}
                  disabled={reviewingId === receiptModal.id}
                  className="flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-40"
                  style={{ background: "#22c55e", color: "#fff" }}
                >
                  {reviewingId === receiptModal.id ? <RefreshCw size={14} className="animate-spin" /> : <ThumbsUp size={14} />}
                  Accept & Activate
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header
        className="sticky top-0 z-40 border-b border-white/[0.07]"
        style={{ background: "rgba(12,9,0,0.95)", backdropFilter: "blur(16px)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: GOLD }}
            >
              <BarChart3 size={16} color="#0C0900" />
            </div>
            <div>
              <h1 className="font-black text-sm text-white leading-none">Admin Dashboard</h1>
              <p className="text-[10px] text-white/35">FortuneX / Glamour</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowEmailer(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
              style={{ background: "rgba(201,162,39,0.12)", color: GOLD, border: `1px solid rgba(201,162,39,0.2)` }}
            >
              <Mail size={13} /> Email Campaign
            </button>
            <button
              onClick={fetchUsers}
              className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/[0.06] transition-all"
              title="Refresh"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all"
              title="Log out"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Total Registered", value: stats.total, icon: Users, color: "#6366f1" },
            { label: "Paid Members", value: stats.paid, icon: CheckCircle, color: "#22c55e" },
            { label: "Pending Payment", value: stats.pending, icon: Clock, color: GOLD },
            { label: "Receipts Pending", value: receiptPending, icon: Bell, color: "#60a5fa" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div
              key={label}
              className="rounded-2xl p-4 border border-white/[0.06] relative overflow-hidden"
              style={{ background: "rgba(255,255,255,0.025)" }}
            >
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

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-5">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
            <input
              type="text"
              placeholder="Search by name, email, phone…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/[0.04] border border-white/[0.07] rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-yellow-500/40 transition-all"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60">
                <X size={13} />
              </button>
            )}
          </div>

          <div className="relative">
            <Filter size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-white/[0.04] border border-white/[0.07] rounded-xl pl-9 pr-8 py-2.5 text-sm text-white outline-none focus:border-yellow-500/40 appearance-none transition-all"
              style={{ background: "rgba(255,255,255,0.04)" }}
            >
              <option value="" style={{ background: "#130f02" }}>All Status</option>
              <option value="Pending" style={{ background: "#130f02" }}>Pending</option>
              <option value="Paid" style={{ background: "#130f02" }}>Paid</option>
            </select>
            <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
          </div>

          {countries.length > 0 && (
            <div className="relative">
              <Globe size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
              <select
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className="bg-white/[0.04] border border-white/[0.07] rounded-xl pl-9 pr-8 py-2.5 text-sm text-white outline-none focus:border-yellow-500/40 appearance-none transition-all"
                style={{ background: "rgba(255,255,255,0.04)" }}
              >
                <option value="" style={{ background: "#130f02" }}>All Countries</option>
                {countries.map((c) => (
                  <option key={c} value={c} style={{ background: "#130f02" }}>{c}</option>
                ))}
              </select>
              <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
            </div>
          )}

          <button
            onClick={() => setShowEmailer(true)}
            className="sm:hidden flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all"
            style={{ background: "rgba(201,162,39,0.12)", color: GOLD, border: `1px solid rgba(201,162,39,0.2)` }}
          >
            <Mail size={13} /> Email
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4">
            <AlertCircle size={15} />
            {error}
          </div>
        )}

        {/* Table */}
        <div
          className="rounded-2xl border border-white/[0.06] overflow-hidden"
          style={{ background: "rgba(255,255,255,0.02)" }}
        >
          {loading && users.length === 0 ? (
            <div className="flex items-center justify-center py-20">
              <RefreshCw size={24} className="animate-spin text-white/20" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-20 text-white/30">
              <Users size={36} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">No users found</p>
              {(statusFilter || countryFilter || search) && (
                <button
                  onClick={() => { setStatusFilter(""); setCountryFilter(""); setSearch(""); }}
                  className="mt-2 text-xs text-yellow-500/60 hover:text-yellow-500 transition-colors"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    {["User", "Contact", "Country", "Amount", "Status", "Receipt", "User Key", "Joined", "Actions"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-white/25">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => {
                    const hasReceipt = user.verificationStatus === "receipt_submitted";
                    const isRejected = user.verificationStatus === "rejected";
                    return (
                      <tr
                        key={user.id}
                        className="border-b border-white/[0.04] hover:bg-white/[0.025] transition-colors"
                        style={hasReceipt ? { background: "rgba(96,165,250,0.03)" } : undefined}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-black"
                              style={{ background: "rgba(201,162,39,0.12)", color: GOLD }}
                            >
                              {user.fullName.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-white text-xs">{user.fullName}</p>
                              <p className="text-white/35 text-[10px]">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-white/50 text-xs">{user.phone}</td>
                        <td className="px-4 py-3 text-white/60 text-xs">{user.country}</td>
                        <td className="px-4 py-3 text-xs font-semibold" style={{ color: GOLD }}>
                          {user.currency} {user.amount.toLocaleString()}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleStatusToggle(user)}
                            disabled={updatingId === user.id}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all hover:scale-105"
                            style={{
                              background: user.paymentStatus === "Paid" ? "rgba(34,197,94,0.12)" : "rgba(234,179,8,0.12)",
                              color: user.paymentStatus === "Paid" ? "#86efac" : "#fde047",
                              border: `1px solid ${user.paymentStatus === "Paid" ? "rgba(34,197,94,0.25)" : "rgba(234,179,8,0.25)"}`,
                            }}
                            title="Click to toggle status"
                          >
                            {updatingId === user.id ? (
                              <RefreshCw size={9} className="animate-spin" />
                            ) : user.paymentStatus === "Paid" ? (
                              <CheckCircle size={9} />
                            ) : (
                              <Clock size={9} />
                            )}
                            {user.paymentStatus}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          {hasReceipt ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => setReceiptModal(user)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold transition-all hover:scale-105"
                                style={{ background: "rgba(96,165,250,0.12)", color: "#93c5fd", border: "1px solid rgba(96,165,250,0.25)" }}
                              >
                                <FileImage size={9} /> View
                              </button>
                              <button
                                onClick={() => handleReview(user, "accept")}
                                disabled={reviewingId === user.id}
                                className="p-1 rounded-lg text-green-400 hover:bg-green-500/10 transition-all"
                                title="Accept"
                              >
                                {reviewingId === user.id ? <RefreshCw size={11} className="animate-spin" /> : <ThumbsUp size={11} />}
                              </button>
                              <button
                                onClick={() => handleReview(user, "reject")}
                                disabled={reviewingId === user.id}
                                className="p-1 rounded-lg text-red-400 hover:bg-red-500/10 transition-all"
                                title="Reject"
                              >
                                <ThumbsDown size={11} />
                              </button>
                            </div>
                          ) : isRejected ? (
                            <span className="text-[10px] text-red-400/70">Rejected</span>
                          ) : (
                            <span className="text-white/15 text-[10px]">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-[10px] text-white/40">
                          {user.userKey ? (
                            <span style={{ color: GOLD }}>{user.userKey}</span>
                          ) : (
                            <span className="text-white/20">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-white/35 text-[10px]">
                          {new Date(user.createdAt).toLocaleDateString("en-GB", {
                            day: "2-digit", month: "short", year: "numeric",
                          })}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDelete(user.id)}
                              disabled={deletingId === user.id}
                              className="p-1.5 rounded-lg text-white/25 hover:text-red-400 hover:bg-red-500/10 transition-all"
                              title="Delete user"
                            >
                              {deletingId === user.id
                                ? <RefreshCw size={13} className="animate-spin" />
                                : <Trash2 size={13} />}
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
          {users.length > 0 && (
            <div className="px-4 py-3 border-t border-white/[0.05] flex items-center justify-between">
              <p className="text-xs text-white/30">
                Showing <span className="text-white/50 font-semibold">{users.length}</span> of{" "}
                <span className="text-white/50 font-semibold">{stats.total}</span> users
              </p>
              <div className="flex items-center gap-2 text-[10px] text-white/25">
                <div className="w-2 h-2 rounded-full bg-green-400/60" />
                {stats.paid} paid
                <div className="w-2 h-2 rounded-full bg-yellow-400/60 ml-2" />
                {stats.pending} pending
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
