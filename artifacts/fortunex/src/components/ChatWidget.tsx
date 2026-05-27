import { useState, useEffect, useRef, useCallback } from "react";
import { MessageCircle, X, Send, ChevronDown, User, Clock } from "lucide-react";

const GOLD = "#C9A227";
const API  = `${import.meta.env.BASE_URL}api/messages`;

interface ChatMsg {
  id: string;
  name: string;
  email: string;
  content: string;
  isAdmin: boolean;
  createdAt: string;
}

function fmtTime(d: string) {
  return new Date(d).toLocaleString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: true });
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const storedEmail = useRef(localStorage.getItem("chat_email") || "");

  useEffect(() => {
    if (storedEmail.current) {
      setEmail(storedEmail.current);
      loadHistory(storedEmail.current);
    }
    const handler = () => setOpen(true);
    window.addEventListener("openChatWidget", handler);
    return () => window.removeEventListener("openChatWidget", handler);
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const loadHistory = useCallback(async (em: string) => {
    setLoading(true); setError("");
    try {
      const r = await fetch(`${API}/history?email=${encodeURIComponent(em)}`);
      if (!r.ok) throw new Error("Failed");
      const d = await r.json();
      setMessages(d.messages || []);
      setSubmitted(true);
    } catch {
      setError("Could not load chat history.");
    } finally { setLoading(false); }
  }, []);

  const sendMessage = async () => {
    if (!draft.trim() || !name.trim() || !email.trim()) return;
    setSending(true);
    try {
      const r = await fetch(`${API}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, country, content: draft.trim() }),
      });
      if (!r.ok) throw new Error("Failed");
      const d = await r.json();
      if (d.success) {
        setMessages((p) => [...p, d.message]);
        setDraft("");
        localStorage.setItem("chat_email", email);
        setSubmitted(true);
      }
    } catch {
      setError("Message failed to send. Try again.");
    } finally { setSending(false); }
  };

  return (
    <>
      {/* floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-[80] w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95"
          style={{ background: GOLD, color: "#020617" }}
          aria-label="Chat with us"
        >
          <MessageCircle size={26} />
        </button>
      )}

      {/* chat panel */}
      {open && (
        <div className="fixed bottom-5 right-5 z-[80] w-[340px] max-w-[92vw] rounded-2xl border shadow-2xl flex flex-col overflow-hidden"
          style={{ background: "#0f172a", borderColor: "rgba(201,162,39,0.25)", height: "520px", maxHeight: "70vh" }}>

          {/* header */}
          <div className="flex items-center justify-between px-4 py-3 border-b" style={{ background: "#0b1220", borderColor: "rgba(255,255,255,0.06)" }}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "rgba(201,162,39,0.15)" }}>
                <MessageCircle size={15} style={{ color: GOLD }} />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Glamour Support</p>
                <p className="text-[10px] text-white/35 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                  We reply within 24 hours
                </p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/30 hover:text-white transition-colors">
              <ChevronDown size={20} />
            </button>
          </div>

          {/* messages area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
            {!submitted && !loading && messages.length === 0 && (
              <div className="text-center py-8 text-white/30">
                <MessageCircle size={36} className="mx-auto mb-2 opacity-40" />
                <p className="text-xs">Hi there! How can we help you today?</p>
                <p className="text-[10px] mt-1 text-white/20">Fill in your details below to start chatting.</p>
              </div>
            )}
            {loading && (
              <div className="text-center py-6 text-white/30 text-xs">Loading messages...</div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.isAdmin ? "justify-start" : "justify-end"}`}>
                <div className={`max-w-[82%] rounded-xl px-3 py-2 text-xs ${m.isAdmin ? "rounded-tl-sm" : "rounded-tr-sm"}`}
                  style={{
                    background: m.isAdmin ? "rgba(255,255,255,0.06)" : "rgba(201,162,39,0.12)",
                    color: m.isAdmin ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.9)",
                    border: m.isAdmin ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(201,162,39,0.2)",
                  }}>
                  <p className="text-[10px] font-bold mb-0.5" style={{ color: m.isAdmin ? "#93c5fd" : GOLD }}>
                    {m.isAdmin ? "Glamour Support" : m.name}
                  </p>
                  <p className="leading-relaxed whitespace-pre-wrap">{m.content}</p>
                  <p className="text-[9px] text-white/25 mt-1 flex items-center gap-1">
                    <Clock size={8} /> {fmtTime(m.createdAt)}
                  </p>
                </div>
              </div>
            ))}
            {error && <p className="text-center text-[10px] text-red-400 py-2">{error}</p>}
          </div>

          {/* input */}
          <div className="px-3 py-2.5 border-t" style={{ borderColor: "rgba(255,255,255,0.06)", background: "#0b1220" }}>
            {!submitted && (
              <div className="grid grid-cols-2 gap-1.5 mb-2">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name"
                  className="px-2.5 py-1.5 rounded-lg text-[11px] bg-white/[0.04] border border-white/[0.08] text-white placeholder-white/25 outline-none focus:border-white/20" />
                <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email"
                  className="px-2.5 py-1.5 rounded-lg text-[11px] bg-white/[0.04] border border-white/[0.08] text-white placeholder-white/25 outline-none focus:border-white/20" />
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone (opt)"
                  className="px-2.5 py-1.5 rounded-lg text-[11px] bg-white/[0.04] border border-white/[0.08] text-white placeholder-white/25 outline-none focus:border-white/20" />
                <input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Country (opt)"
                  className="px-2.5 py-1.5 rounded-lg text-[11px] bg-white/[0.04] border border-white/[0.08] text-white placeholder-white/25 outline-none focus:border-white/20" />
              </div>
            )}
            <div className="flex gap-2">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder="Type your message..."
                rows={1}
                className="flex-1 px-3 py-2 rounded-xl text-xs bg-white/[0.04] border border-white/[0.08] text-white placeholder-white/25 outline-none focus:border-white/20 resize-none max-h-[80px]"
              />
              <button
                onClick={sendMessage}
                disabled={sending || !draft.trim() || !name.trim() || !email.trim()}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:opacity-30"
                style={{ background: GOLD, color: "#020617" }}
              >
                {sending ? <span className="w-3 h-3 border-2 border-[#020617]/30 border-t-[#020617] rounded-full animate-spin" /> : <Send size={15} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
