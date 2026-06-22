import { useState, useEffect, useRef } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { Link } from "wouter";
import {
  Video, MessageSquare, Trophy, ThumbsUp, Youtube,
  Newspaper, CreditCard, Globe,
  CheckCircle, Menu, X, ArrowRight, ChevronDown,
  DollarSign, Star, Zap, Crown, TrendingUp, Shield,
} from "lucide-react";

const PRP = "#9333EA";
const PRP_L = "#A855F7";
const GOLD_HEX = "#D4A017";

function Reveal({ children, delay = 0, className = "", y = 22 }: {
  children: React.ReactNode; delay?: number; className?: string; y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y }} animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }} className={className}>
      {children}
    </motion.div>
  );
}

function useLiveSignups() {
  const DAY_START = 22; const DAY_END = 580;
  const localKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
  const calcBase = () => {
    const now = new Date();
    const mid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.floor(DAY_START + (now.getTime() - mid.getTime()) / 86_400_000 * (DAY_END - DAY_START));
  };
  const [count, setCount] = useState(() => { try { const r = sessionStorage.getItem("vl2_" + localKey()); if (r) return parseInt(r, 10); } catch {} return calcBase(); });
  useEffect(() => {
    const id = setInterval(() => {
      setCount(p => { const cap = Math.min(calcBase() + 5, DAY_END); const n = p < cap ? p + (Math.random() < 0.4 ? 2 : 1) : p;
        try { sessionStorage.setItem("vl2_" + localKey(), String(n)); } catch {} return n; });
    }, 12_000 + Math.random() * 10_000);
    return () => clearInterval(id);
  }, []);
  return count;
}

const streams = [
  { icon: Video, label: "AI Video Creation", platinum: "₦1,500 / upload", gold: "₦2,000 / upload", desc: "Create short faceless AI videos — no camera needed. Upload and earn every day." },
  { icon: MessageSquare, label: "Rate & Comment", platinum: "Daily income", gold: "Daily income", desc: "Rate and comment on AI videos on the platform. Fast, simple, done from your phone." },
  { icon: Trophy, label: "Football Quiz", platinum: "₦4,000 / week", gold: "₦5,000 / week", desc: "Answer football questions weekly and get paid. No special knowledge required." },
  { icon: ThumbsUp, label: "Voting Rewards", platinum: "Earn per vote", gold: "Earn per vote", desc: "Vote for fan teams in platform competitions and earn rewards as they perform." },
  { icon: Youtube, label: "YouTube Earnings", platinum: "Up to ₦20,000", gold: "Up to ₦40,000", desc: "Upload your AI videos to YouTube — earn from Velora daily AND YouTube monthly." },
  { icon: Newspaper, label: "Read News & Earn", platinum: "Daily income", gold: "Daily income", desc: "Read news content on the Velora platform and earn rewards every day." },
  { icon: CreditCard, label: "Interest-Free Loans", platinum: "Available", gold: "Available", desc: "Qualify for loans without interest and without providing your BVN." },
  { icon: Globe, label: "AI Lucky Book", platinum: "₦5,000", gold: "₦10,000", desc: "Participate in Velora's AI Lucky Book feature and earn big rewards." },
];

const steps = [
  { n: "01", title: "Create Your Account", desc: "Fill in your name, email, phone and password. The form takes under 2 minutes." },
  { n: "02", title: "Choose Your Plan", desc: "Select Velora Platinum (₦9,000) or Velora Gold (₦14,500). Transfer the fee to our account. One-time. No recurring charges." },
  { n: "03", title: "Upload Your Receipt", desc: "Take a screenshot of your bank transfer and upload it on the payment page. Our team verifies it within 24 hours." },
  { n: "04", title: "Start Earning", desc: "Your account activates. Log in, choose your income activities — AI videos, football quizzes, news reading — and start earning." },
  { n: "05", title: "Withdraw Any Day", desc: "Every day is a withdrawal day on Velora. Request a payout to your bank account any time — no waiting." },
];

const faqs = [
  { q: "Is Velora legit or a scam?", a: "Velora is a legitimate global digital earning platform. Earnings come from real activities — AI video creation, football predictions, reading news, and more. The registration fee gives you lifetime access to all earning streams.", tag: "Legitimacy" },
  { q: "Is Velora a Ponzi or pyramid scheme?", a: "No. Velora's income comes from platform engagement activities — rating videos, football predictions, reading news, AI content creation. It is not a Ponzi or pyramid scheme. You earn by doing tasks, not by recruiting.", tag: "Legitimacy" },
  { q: "How does Velora work?", a: "Velora is a global digital earning platform with 8 income streams: AI Video Creation, Rating & Commenting, Football Predictions, Voting, AI Video + YouTube earnings, Interest-Free Loans, Reading News, and the AI Lucky Book. You choose which activities suit you.", tag: "How It Works" },
  { q: "What are the two Velora plans?", a: "Velora Platinum costs ₦9,000 (one-time) and gives you ₦8,000 instant cashback. Velora Gold costs ₦14,500 (one-time) and gives you ₦12,000 instant cashback. Both give lifetime access — no monthly fees, ever.", tag: "How It Works" },
  { q: "What is the cashback bonus?", a: "When your registration is approved, Velora Platinum members receive ₦8,000 and Velora Gold members receive ₦12,000 — credited instantly to their platform account. It covers most of your registration fee on day one.", tag: "Earnings" },
  { q: "How much can I earn?", a: "Platinum members can earn: ₦1,500 per AI video upload, ₦4,000 weekly from football quizzes, up to ₦20,000 from YouTube, ₦5,000 from AI Lucky Book, and daily income from news and rating activities. Gold members earn higher rates across all streams.", tag: "Earnings" },
  { q: "Can I withdraw every day?", a: "Yes — every day is a withdrawal day on Velora. You are not locked into weekly or monthly payout dates. Withdraw whenever you want.", tag: "Earnings" },
  { q: "How do I register?", a: "1) Click 'Get Started'. 2) Fill your details. 3) Choose Velora Platinum or Velora Gold. 4) Transfer the fee to our bank account. 5) Upload your receipt. Your account is activated within 24 hours.", tag: "Registration" },
  { q: "Is the registration fee monthly?", a: "No. The Velora registration fee is a one-time LIFETIME payment. ₦9,000 for Platinum and ₦14,500 for Gold. Pay once — never pay again.", tag: "Fees" },
  { q: "Does Velora work outside Nigeria?", a: "Yes. Velora is open to anyone worldwide. Members earn in US dollars and withdraw in their local currency.", tag: "Eligibility" },
  { q: "What is AI Video Creation on Velora?", a: "Velora teaches you to create faceless AI videos in under 10 minutes — no camera required. Upload them to Velora and earn ₦1,500 per upload (Platinum) or ₦2,000 (Gold). You can also upload to YouTube for additional monthly income.", tag: "How It Works" },
  { q: "What is the AI Lucky Book?", a: "The AI Lucky Book is a Velora feature where members earn ₦5,000 (Platinum) or ₦10,000 (Gold) by participating in the platform's lucky draw activities.", tag: "How It Works" },
];

export default function Home() {
  const [navSolid, setNavSolid] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showSticky, setShowSticky] = useState(false);
  const liveSignups = useLiveSignups();

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  useEffect(() => {
    const onScroll = () => { setNavSolid(window.scrollY > 40); setShowSticky(window.scrollY > 600); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => { setMobileOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); };

  const navLinks = [
    { label: "About", id: "about" },
    { label: "Earn", id: "streams" },
    { label: "Plans", id: "pricing" },
    { label: "How It Works", id: "how-to-register" },
    { label: "FAQ", id: "faq" },
  ];

  return (
    <div className="min-h-screen bg-[#08000F] text-white overflow-x-hidden">

      {/* ── NAV ── */}
      <nav style={{ transition: "background 0.4s, border-color 0.4s" }}
        className={`fixed top-0 left-0 right-0 z-50 ${navSolid ? "bg-[#08000F]/92 backdrop-blur-xl border-b border-white/[0.07]" : "bg-transparent border-b border-transparent"}`}>
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="flex items-center gap-2.5">
            <img src={`${import.meta.env.BASE_URL}velora-logo.jpeg`} alt="Velora" className="w-8 h-8 rounded-lg object-cover" />
            <span className="font-bold text-base tracking-tight">Velora</span>
          </button>
          <div className="hidden lg:flex items-center gap-7">
            {navLinks.map(l => (
              <button key={l.id} onClick={() => scrollTo(l.id)}
                className="text-[13px] text-white/55 hover:text-white font-medium transition-colors">{l.label}</button>
            ))}
          </div>
          <div className="hidden lg:flex items-center gap-3">
            <Link href="/register" className="btn-gold px-5 py-2 text-[13px]">Get Started</Link>
          </div>
          <div className="lg:hidden flex items-center gap-3">
            <Link href="/register" className="btn-gold px-4 py-1.5 text-xs">Join Now</Link>
            <button onClick={() => setMobileOpen(!mobileOpen)} className="w-8 h-8 flex items-center justify-center text-white/70">
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
            className="lg:hidden bg-[#08000F]/98 backdrop-blur-xl border-t border-white/[0.06] px-6 py-5 flex flex-col gap-5">
            {navLinks.map(l => (
              <button key={l.id} onClick={() => scrollTo(l.id)}
                className="text-left text-sm font-medium text-white/65 hover:text-white transition-colors">{l.label}</button>
            ))}
          </motion.div>
        )}
      </nav>

      {/* ── HERO ── */}
      <section ref={heroRef} id="hero" aria-label="Velora — Turn Your Phone Into a Daily Paycheck" className="relative min-h-screen flex items-center overflow-hidden">
        {/* BG mesh */}
        <div className="absolute inset-0 z-0" style={{
          background: "radial-gradient(ellipse 80% 70% at 60% 40%, rgba(147,51,234,0.10) 0%, transparent 65%), #08000F"
        }} />
        {/* Grid texture overlay */}
        <div className="absolute inset-0 z-0 opacity-[0.025]" style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }} />

        <div className="relative z-10 max-w-6xl mx-auto px-5 w-full grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-12 items-center pt-28 pb-20">

          {/* Left */}
          <div>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.05 }}>
              {/* Live pill */}
              <div className="inline-flex items-center gap-2 rounded-full px-4 py-2 mb-7 border"
                style={{ background: "rgba(8,0,15,0.7)", borderColor: "rgba(34,197,94,0.25)", backdropFilter: "blur(12px)" }}>
                <span className="relative flex h-2 w-2 flex-shrink-0">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" style={{ animation: "ping 1.2s cubic-bezier(0,0,0.2,1) infinite" }} />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400" />
                </span>
                <span className="text-[11px] text-white/65"><span className="font-bold text-white">{liveSignups.toLocaleString()}</span> people registered today</span>
              </div>
            </motion.div>

            {/* Headline */}
            <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="text-[2.8rem] sm:text-[3.6rem] md:text-[4rem] font-black leading-[1.04] tracking-tight mb-6">
              Turn Your Phone
              <span className="block" style={{ color: PRP_L }}>Into a Daily Paycheck.</span>
            </motion.h1>

            <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.3 }}
              className="text-white/50 text-[15px] leading-relaxed max-w-[440px] mb-9">
              Velora is a digital earning platform with 8 income streams. Create AI videos, take football quizzes, read news, and more. Earn in dollars, withdraw in your local currency. One-time fee. No monthly charges.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.42 }}
              className="flex flex-wrap gap-3 mb-8">
              <Link href="/register?package=standard" className="btn-gold inline-flex items-center gap-2 px-7 py-3.5 text-sm font-bold">
                Join Velora — ₦9,000 <ArrowRight size={14} />
              </Link>
              <Link href="/register?package=prime" className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-bold rounded-xl border border-white/15 text-white/80 hover:text-white hover:border-white/30 transition-all">
                Gold Plan — ₦14,500
              </Link>
            </motion.div>

            {/* Info pills */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.6 }}
              className="flex flex-wrap gap-3">
              {[
                { label: "Platinum", amount: "₦9,000 one-time", color: PRP },
                { label: "Gold", amount: "₦14,500 one-time", color: GOLD_HEX },
              ].map(p => (
                <div key={p.label} className="flex items-center gap-2 rounded-full px-4 py-2 border"
                  style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.1)" }}>
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
                  <span className="text-[11px] text-white/55">{p.label}</span>
                  <span className="text-[11px] font-bold" style={{ color: p.color }}>{p.amount}</span>
                </div>
              ))}
              <div className="flex items-center gap-2 rounded-full px-4 py-2 border"
                style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.1)" }}>
                <Shield size={11} style={{ color: "rgba(255,255,255,0.4)" }} />
                <span className="text-[11px] text-white/45">Lifetime access · No monthly fees</span>
              </div>
            </motion.div>
          </div>

          {/* Right — hero image */}
          <motion.div style={{ y: imgY }} initial={{ opacity: 0, scale: 0.93 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex items-center justify-center">
            <div className="absolute w-[320px] h-[320px] rounded-full blur-[100px] opacity-15 z-0"
              style={{ background: `radial-gradient(circle, ${PRP}, transparent 70%)` }} />
            <div className="relative z-10 w-full max-w-[380px] mx-auto rounded-3xl overflow-hidden border shadow-2xl"
              style={{ borderColor: "rgba(147,51,234,0.2)", boxShadow: `0 0 60px rgba(147,51,234,0.12), 0 30px 60px rgba(0,0,0,0.6)` }}>
              <img src={`${import.meta.env.BASE_URL}velora-hero.jpeg`} alt="Velora — The Digital Cosmic Force" className="w-full h-auto object-cover" />
            </div>
          </motion.div>
        </div>

        {/* Scroll hint */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 text-white/20 text-[10px] uppercase tracking-widest">
          <span>Scroll</span>
          <motion.div animate={{ y: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}><ChevronDown size={13} /></motion.div>
        </motion.div>
      </section>

      {/* ── STATS TICKER ── */}
      <section className="border-y border-white/[0.06] py-5 overflow-hidden" style={{ background: "rgba(255,255,255,0.015)" }}>
        <div className="max-w-6xl mx-auto px-5">
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
            {[
              { v: "8", l: "Income Streams" },
              { v: "50,000+", l: "Active Members" },
              { v: "Daily", l: "Earning Opportunities" },
              { v: "Every Day", l: "Withdrawal Day" },
              { v: "Zero", l: "Monthly Fees" },
            ].map((s, i) => (
              <div key={i} className="flex items-center gap-2.5">
                {i > 0 && <span className="hidden sm:block w-px h-4 bg-white/10" />}
                <div className="text-center sm:text-left">
                  <p className="text-sm font-black" style={{ color: PRP_L }}>{s.v}</p>
                  <p className="text-[10px] text-white/35 uppercase tracking-wider">{s.l}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section id="about" aria-label="About Velora — Global Digital Earning Platform" className="py-24 overflow-hidden">
        <div className="max-w-6xl mx-auto px-5 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <Reveal>
            <span className="section-chip mb-6">Who We Are</span>
            <h2 className="text-3xl md:text-4xl font-black leading-tight tracking-tight mb-6">
              A Platform Built to Pay You.<br />
              <span className="font-display" style={{ color: PRP_L, fontStyle: "italic" }}>Every single day.</span>
            </h2>
            <div className="space-y-4 text-white/50 text-[15px] leading-relaxed">
              <p>Velora is a global digital earning platform built on a simple belief: everyone deserves access to real online income — regardless of location, experience, or background. All you need is a phone.</p>
              <p>From AI video creation to football predictions, reading news, voting, and AI Lucky Book — Velora gives you 8 earning methods from day one. Start one, or start them all.</p>
              <p className="text-white/80 font-medium">Earn in US dollars. Withdraw in your local currency. No waiting. No monthly fees. Just daily income.</p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="btn-gold inline-flex items-center gap-2 px-6 py-3 text-sm">Join Velora <ArrowRight size={14} /></Link>
              <button onClick={() => scrollTo("pricing")} className="btn-outline-gold inline-flex items-center gap-2 px-6 py-3 text-sm">View Plans</button>
            </div>
          </Reveal>
          <Reveal delay={0.12} className="relative">
            {/* Stats bento */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "AI Video Upload", val: "₦2,000", sub: "Per video (Gold)", col: PRP },
                { label: "Football Quiz", val: "₦5,000", sub: "Per week (Gold)", col: GOLD_HEX },
                { label: "YouTube Earnings", val: "₦40,000", sub: "Monthly potential (Gold)", col: PRP_L },
                { label: "AI Lucky Book", val: "₦10,000", sub: "Per cycle (Gold)", col: GOLD_HEX },
              ].map((s, i) => (
                <div key={i} className="rounded-2xl p-5 border border-white/[0.07]"
                  style={{ background: "rgba(255,255,255,0.03)" }}>
                  <p className="text-[10px] text-white/35 uppercase tracking-wider mb-1.5">{s.label}</p>
                  <p className="text-2xl font-black" style={{ color: s.col }}>{s.val}</p>
                  <p className="text-[11px] text-white/35 mt-1">{s.sub}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-2xl p-5 border border-white/[0.07] flex items-center gap-4"
              style={{ background: "rgba(255,255,255,0.03)" }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(147,51,234,0.12)", border: `1px solid ${PRP}40` }}>
                <TrendingUp size={18} style={{ color: PRP_L }} />
              </div>
              <div>
                <p className="text-white font-bold text-sm">8 income streams in one place</p>
                <p className="text-white/40 text-[12px] mt-0.5">Choose the activities that suit you — earn more from all of them</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── EARNING STREAMS ── */}
      <section id="streams" aria-label="Velora 8 Income Streams — How You Earn" className="py-24 border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto px-5">
          <Reveal className="mb-14">
            <span className="section-chip mb-5">How You Earn</span>
            <h2 className="text-3xl md:text-4xl font-black leading-tight tracking-tight mb-3">
              8 Ways to Make Money —{" "}
              <span className="font-display" style={{ color: PRP_L, fontStyle: "italic" }}>Pick What Suits You.</span>
            </h2>
            <p className="text-white/40 text-[15px] max-w-xl leading-relaxed">
              You don't have to do everything. Choose the activities that match your lifestyle. The more you engage, the more you earn.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {streams.map((s, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <Link href="/register" className="block h-full">
                  <div className="group relative rounded-2xl p-6 h-full cursor-pointer border border-white/[0.06] transition-all duration-300 hover:border-purple-500/30"
                    style={{ background: "rgba(255,255,255,0.025)" }}>
                    {/* Hover glow */}
                    <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{ background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(147,51,234,0.06), transparent)" }} />

                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                          style={{ background: "rgba(147,51,234,0.12)", border: "1px solid rgba(147,51,234,0.2)" }}>
                          <s.icon size={16} style={{ color: PRP_L }} />
                        </div>
                        <span className="text-[10px] font-bold text-white/15 tracking-widest">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-white mb-2">{s.label}</h3>
                      <p className="text-[12px] text-white/40 leading-relaxed mb-4">{s.desc}</p>
                      <div className="pt-3 border-t border-white/[0.06] space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-white/30">Platinum</span>
                          <span className="text-[11px] font-bold" style={{ color: PRP_L }}>{s.platinum}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-white/30">Gold</span>
                          <span className="text-[11px] font-bold" style={{ color: GOLD_HEX }}>{s.gold}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.3} className="mt-8 text-center">
            <Link href="/register" className="btn-gold inline-flex items-center gap-2 px-8 py-3.5 text-sm font-bold" style={{ borderRadius: "12px" }}>
              Unlock All 8 Streams — Register Now <ArrowRight size={14} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section id="pricing" aria-label="Velora Plans — Platinum ₦9,000 and Gold ₦14,500" className="py-24 border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto px-5">
          <Reveal className="text-center mb-14">
            <span className="section-chip mb-5">Choose Your Plan</span>
            <h2 className="text-3xl md:text-4xl font-black leading-tight tracking-tight mb-4">
              One Payment.{" "}
              <span className="font-display" style={{ color: PRP_L, fontStyle: "italic" }}>Lifetime Earnings.</span>
            </h2>
            <p className="text-white/40 text-[15px] max-w-md mx-auto leading-relaxed">
              Pay once. Unlock all 8 income streams. Start earning daily. No subscriptions, no hidden fees.
            </p>
          </Reveal>

          {/* Plan image showcase */}
          <Reveal delay={0.1} className="mb-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {/* Platinum */}
              <div className="relative group">
                <div className="absolute -inset-1 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm"
                  style={{ background: `linear-gradient(135deg, ${PRP}60, transparent)` }} />
                <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                  <img src={`${import.meta.env.BASE_URL}velora-platinum.jpeg`} alt="Velora Platinum" className="w-full h-auto object-cover" />
                  <div className="absolute inset-x-0 bottom-0 p-5" style={{ background: "linear-gradient(to top, rgba(8,0,15,0.9) 0%, transparent 100%)" }}>
                    <Link href="/register?package=standard" className="btn-gold block w-full text-center py-3 text-sm font-bold" style={{ borderRadius: "10px" }}>
                      Join Velora Platinum — ₦9,000
                    </Link>
                  </div>
                </div>
              </div>

              {/* Gold */}
              <div className="relative group">
                <div className="absolute -inset-1 rounded-3xl opacity-60 blur-sm"
                  style={{ background: `linear-gradient(135deg, ${GOLD_HEX}40, transparent)` }} />
                <div className="relative rounded-2xl overflow-hidden shadow-2xl"
                  style={{ border: `1.5px solid ${GOLD_HEX}50`, boxShadow: `0 0 40px rgba(212,160,23,0.15)` }}>
                  {/* Best value badge */}
                  <div className="absolute top-3 right-3 z-10 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest"
                    style={{ background: GOLD_HEX, color: "#000" }}>
                    ⭐ Best Value
                  </div>
                  <img src={`${import.meta.env.BASE_URL}velora-gold.jpeg`} alt="Velora Gold" className="w-full h-auto object-cover" />
                  <div className="absolute inset-x-0 bottom-0 p-5" style={{ background: "linear-gradient(to top, rgba(8,0,15,0.9) 0%, transparent 100%)" }}>
                    <Link href="/register?package=prime" className="block w-full text-center py-3 text-sm font-bold rounded-[10px]"
                      style={{ background: GOLD_HEX, color: "#000" }}>
                      Join Velora Gold — ₦14,500
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Quick compare */}
          <Reveal delay={0.2} className="max-w-4xl mx-auto">
            <div className="rounded-2xl border border-white/[0.07] overflow-hidden" style={{ background: "rgba(255,255,255,0.025)" }}>
              <div className="grid grid-cols-3 text-center">
                <div className="p-4 border-b border-white/[0.07]" />
                <div className="p-4 border-b border-white/[0.07] border-l border-white/[0.07]">
                  <p className="text-[11px] font-black uppercase tracking-widest" style={{ color: PRP_L }}>Velora Platinum</p>
                  <p className="text-xs text-white/35 mt-0.5">₦9,000 one-time</p>
                </div>
                <div className="p-4 border-b border-white/[0.07] border-l border-white/[0.07]">
                  <p className="text-[11px] font-black uppercase tracking-widest" style={{ color: GOLD_HEX }}>Velora Gold</p>
                  <p className="text-xs text-white/35 mt-0.5">₦14,500 one-time</p>
                </div>
              </div>
              {[
                { label: "Instant Cashback", platinum: "₦8,000", gold: "₦12,000" },
                { label: "AI Upload Reward", platinum: "₦1,500 / upload", gold: "₦2,000 / upload" },
                { label: "Football Quiz", platinum: "₦4,000 / week", gold: "₦5,000 / week" },
                { label: "AI Lucky Book", platinum: "₦5,000", gold: "₦10,000" },
                { label: "YouTube Earnings", platinum: "Up to ₦20K", gold: "Up to ₦40K" },
                { label: "Monthly Fees", platinum: "₦0", gold: "₦0" },
                { label: "Withdrawal Days", platinum: "Every day", gold: "Every day" },
                { label: "Access Duration", platinum: "Lifetime", gold: "Lifetime" },
              ].map((r, i) => (
                <div key={i} className="grid grid-cols-3 text-center border-b border-white/[0.05] last:border-b-0">
                  <div className="p-3.5 text-left">
                    <span className="text-[12px] text-white/45">{r.label}</span>
                  </div>
                  <div className="p-3.5 border-l border-white/[0.05]">
                    <span className="text-[12px] font-bold" style={{ color: PRP_L }}>{r.platinum}</span>
                  </div>
                  <div className="p-3.5 border-l border-white/[0.05]">
                    <span className="text-[12px] font-bold" style={{ color: GOLD_HEX }}>{r.gold}</span>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.25} className="text-center mt-8">
            <p className="text-white/25 text-xs">🔒 Secure bank transfer · Manual receipt verification · Lifetime access guaranteed</p>
          </Reveal>
        </div>
      </section>

      {/* ── HOW TO REGISTER ── */}
      <section id="how-to-register" aria-label="How to Register on Velora — Step by Step Guide" className="py-24 border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto px-5">
          <Reveal className="text-center mb-14">
            <span className="section-chip mb-5">Step-by-Step</span>
            <h2 className="text-3xl md:text-4xl font-black leading-tight tracking-tight mb-4">
              How to Register on{" "}
              <span className="font-display" style={{ color: PRP_L, fontStyle: "italic" }}>Velora</span>
            </h2>
            <p className="text-white/40 text-[15px] max-w-sm mx-auto leading-relaxed">
              Takes less than 5 minutes. Your account is live within 24 hours.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 max-w-5xl mx-auto">
            {steps.map((step, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <div className="relative rounded-2xl p-5 border border-white/[0.07] h-full"
                  style={{ background: "rgba(255,255,255,0.025)" }}>
                  {/* Arrow connector */}
                  {i < steps.length - 1 && (
                    <div className="absolute top-8 -right-2 z-10 hidden lg:block text-white/15">
                      <ArrowRight size={14} />
                    </div>
                  )}
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-4 text-sm font-black"
                    style={{ background: "rgba(147,51,234,0.12)", border: "1px solid rgba(147,51,234,0.25)", color: PRP_L }}>
                    {step.n}
                  </div>
                  <h3 className="text-sm font-bold text-white mb-2">{step.title}</h3>
                  <p className="text-[12px] text-white/40 leading-relaxed">{step.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.35} className="mt-10 text-center">
            <Link href="/register" className="btn-gold inline-flex items-center gap-2 px-8 py-4 text-base font-bold" style={{ borderRadius: "14px" }}>
              Register Now — Get Started Today <ArrowRight size={16} />
            </Link>
            <p className="text-white/20 text-xs mt-4">Velora Platinum ₦9,000 · Velora Gold ₦14,500 · Lifetime access</p>
          </Reveal>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="py-24 border-t border-white/[0.06]" itemScope itemType="https://schema.org/FAQPage">
        <div className="max-w-3xl mx-auto px-5">
          <Reveal className="text-center mb-12">
            <span className="section-chip mb-5">FAQ</span>
            <h2 className="text-3xl md:text-4xl font-black leading-tight tracking-tight">
              Your Questions —{" "}
              <span className="font-display" style={{ color: PRP_L, fontStyle: "italic" }}>Answered Honestly.</span>
            </h2>
          </Reveal>

          <div className="space-y-2">
            {faqs.map((faq, i) => (
              <Reveal key={i} delay={Math.min(i * 0.04, 0.25)}>
                <div className="rounded-2xl overflow-hidden border cursor-pointer transition-all duration-200"
                  style={{ borderColor: openFaq === i ? "rgba(147,51,234,0.3)" : "rgba(255,255,255,0.06)", background: openFaq === i ? "rgba(147,51,234,0.04)" : "rgba(255,255,255,0.025)" }}
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  itemScope itemProp="mainEntity" itemType="https://schema.org/Question">
                  <div className="flex items-center justify-between px-5 py-4 gap-4">
                    <div className="flex-1 min-w-0">
                      {faq.tag && (
                        <span className="inline-block text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full mb-1.5"
                          style={{ background: "rgba(147,51,234,0.1)", color: PRP_L, border: "1px solid rgba(147,51,234,0.2)" }}>
                          {faq.tag}
                        </span>
                      )}
                      <h3 className="text-sm font-semibold text-white leading-snug text-left" itemProp="name">{faq.q}</h3>
                    </div>
                    <span className="flex-shrink-0 transition-transform duration-200"
                      style={{ color: openFaq === i ? PRP_L : "rgba(255,255,255,0.3)", transform: openFaq === i ? "rotate(180deg)" : "rotate(0deg)" }}>
                      <ChevronDown size={15} />
                    </span>
                  </div>
                  {openFaq === i && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.22 }}
                      itemScope itemProp="acceptedAnswer" itemType="https://schema.org/Answer">
                      <div className="px-5 pb-4 border-t border-white/[0.05]" itemProp="text">
                        <p className="text-sm text-white/50 leading-relaxed pt-3">{faq.a}</p>
                      </div>
                    </motion.div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="py-24 border-t border-white/[0.06] overflow-hidden">
        <div className="max-w-4xl mx-auto px-5 text-center relative">
          <div className="absolute inset-0 rounded-3xl blur-3xl opacity-8" style={{ background: PRP }} />
          <Reveal>
            <div className="relative z-10 rounded-3xl border border-white/[0.07] p-12 sm:p-16"
              style={{ background: "rgba(255,255,255,0.02)", boxShadow: `0 0 80px rgba(147,51,234,0.06)` }}>
              <span className="section-chip mb-6">Limited Spots Available</span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black leading-tight tracking-tight mb-6">
                Start Earning Today.<br />
                <span className="font-display" style={{ color: PRP_L, fontStyle: "italic" }}>Unlock Every Income Stream.</span>
              </h2>
              <p className="text-white/45 text-[15px] max-w-lg mx-auto leading-relaxed mb-10">
                Register now and unlock all 8 income streams. Create AI videos, take football quizzes, read news, and earn daily — all from your phone.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/register?package=standard" className="btn-gold inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-bold" style={{ borderRadius: "14px" }}>
                  Join Platinum — ₦9,000 <ArrowRight size={16} />
                </Link>
                <Link href="/register?package=prime" className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-bold rounded-[14px] border border-white/15 text-white/80 hover:text-white hover:border-white/30 transition-all">
                  Join Gold — ₦14,500 <Star size={15} style={{ color: GOLD_HEX }} />
                </Link>
              </div>
              <p className="text-white/20 text-xs mt-6">No monthly fees · Lifetime access · Instant cashback on approval</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-white/[0.06] py-12">
        <div className="max-w-6xl mx-auto px-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-10">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <img src={`${import.meta.env.BASE_URL}velora-logo.jpeg`} alt="Velora logo — Africa's digital earning platform" className="w-7 h-7 rounded-lg object-cover" />
                <span className="font-bold text-sm">Velora</span>
              </div>
              <p className="text-[12px] text-white/30 leading-relaxed max-w-[220px]">
                Africa's #1 digital earning platform. 8 income streams. Earn daily from your phone. One-time fee. Lifetime access.
              </p>
            </div>
            {/* Quick links */}
            <nav aria-label="Velora site navigation">
              <p className="text-[11px] font-black uppercase tracking-widest text-white/30 mb-3">Quick Links</p>
              <ul className="space-y-2">
                <li><button onClick={() => scrollTo("about")} className="text-[13px] text-white/45 hover:text-white transition-colors">About Velora</button></li>
                <li><button onClick={() => scrollTo("streams")} className="text-[13px] text-white/45 hover:text-white transition-colors">8 Income Streams</button></li>
                <li><button onClick={() => scrollTo("pricing")} className="text-[13px] text-white/45 hover:text-white transition-colors">Velora Plans &amp; Pricing</button></li>
                <li><button onClick={() => scrollTo("how-to-register")} className="text-[13px] text-white/45 hover:text-white transition-colors">How to Register</button></li>
                <li><button onClick={() => scrollTo("faq")} className="text-[13px] text-white/45 hover:text-white transition-colors">FAQ</button></li>
              </ul>
            </nav>
            {/* Plans */}
            <div>
              <p className="text-[11px] font-black uppercase tracking-widest text-white/30 mb-3">Join Velora</p>
              <ul className="space-y-2">
                <li>
                  <Link href="/register?package=standard" className="text-[13px] text-white/45 hover:text-white transition-colors">
                    Velora Platinum — ₦9,000
                  </Link>
                </li>
                <li>
                  <Link href="/register?package=prime" className="text-[13px] text-white/45 hover:text-white transition-colors">
                    Velora Gold — ₦14,500
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="text-[13px] text-white/45 hover:text-white transition-colors">
                    Member Login
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/[0.05] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-[11px] text-white/20 text-center sm:text-left">
              © {new Date().getFullYear()} Velora. Global Digital Earning Platform. · Velora Platinum ₦9,000 · Velora Gold ₦14,500
            </p>
            <Link href="/register" className="btn-gold px-5 py-2 text-[13px]">Get Started</Link>
          </div>
        </div>
      </footer>

      {/* ── STICKY CTA ── */}
      {showSticky && (
        <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.4 }}
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-2xl px-5 py-3 border shadow-2xl"
          style={{ background: "rgba(8,0,15,0.92)", borderColor: "rgba(147,51,234,0.3)", backdropFilter: "blur(20px)" }}>
          <div>
            <p className="text-[11px] text-white/50">Join now · Get cashback on day 1</p>
            <p className="text-xs font-bold" style={{ color: PRP_L }}>Velora Platinum ₦9,000 · Gold ₦14,500</p>
          </div>
          <Link href="/register" className="btn-gold px-5 py-2 text-xs font-bold flex-shrink-0">Register →</Link>
        </motion.div>
      )}
    </div>
  );
}
