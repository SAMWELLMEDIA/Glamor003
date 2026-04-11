import { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Link } from "wouter";
import {
  CheckCircle, XCircle, Menu, X, ArrowRight,
  ChevronDown, ChevronUp, ShieldCheck, Banknote,
  Smartphone, Star, AlertTriangle, DollarSign,
} from "lucide-react";

const GOLD = "#C9A227";

/* ─── Reveal animation helper ─── */
function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 22 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ─── Divider ─── */
function Divider() {
  return (
    <div
      className="w-full h-px my-0"
      style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent)" }}
    />
  );
}

/* ─── Section Chip ─── */
function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest mb-5"
      style={{
        border: "1px solid rgba(201,162,39,0.3)",
        background: "rgba(201,162,39,0.07)",
        color: GOLD,
      }}
    >
      {children}
    </span>
  );
}

/* ─── FAQ Item ─── */
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="rounded-2xl overflow-hidden border cursor-pointer transition-colors duration-200"
      style={{
        borderColor: open ? "rgba(201,162,39,0.3)" : "rgba(255,255,255,0.06)",
        background: open ? "rgba(201,162,39,0.04)" : "rgba(255,255,255,0.025)",
      }}
      onClick={() => setOpen(!open)}
    >
      <div className="flex items-start justify-between px-6 py-5 gap-4">
        <h3 className="text-sm font-semibold text-white leading-snug">{q}</h3>
        <span className="flex-shrink-0 mt-0.5" style={{ color: open ? GOLD : "rgba(255,255,255,0.3)" }}>
          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </span>
      </div>
      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          transition={{ duration: 0.22 }}
        >
          <div
            className="px-6 pb-5 text-sm text-white/55 leading-relaxed border-t pt-4"
            style={{ borderColor: "rgba(201,162,39,0.12)" }}
          >
            {a}
          </div>
        </motion.div>
      )}
    </div>
  );
}

/* ─── Main Component ─── */
export default function Home() {
  const [navSolid, setNavSolid] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setNavSolid(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const navLinks = [
    { label: "About", id: "about" },
    { label: "Is It Legit?", id: "trust" },
    { label: "How to Earn", id: "earnings" },
    { label: "How to Register", id: "steps" },
    { label: "FAQ", id: "faq" },
  ];

  return (
    <div className="min-h-screen bg-[#0C0900] text-white overflow-x-hidden">

      {/* ── Sticky bottom CTA (mobile-first) ── */}
      <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden p-4 pb-5"
        style={{ background: "linear-gradient(to top, #0C0900 70%, transparent)" }}
      >
        <Link
          href="/register"
          className="btn-gold block w-full text-center py-4 text-[15px] font-bold"
          style={{ borderRadius: "14px", boxShadow: "0 0 30px rgba(201,162,39,0.35)" }}
        >
          Start Registration →
        </Link>
      </div>

      {/* ── NAVBAR ── */}
      <nav
        style={{ transition: "background 0.4s ease, border-color 0.4s ease" }}
        className={`fixed top-0 left-0 right-0 z-50 ${
          navSolid
            ? "bg-[#0C0900]/92 backdrop-blur-xl border-b border-white/[0.07]"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2.5"
          >
            <span
              className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black"
              style={{ background: GOLD, color: "#0C0900" }}
            >G</span>
            <span className="font-bold text-base tracking-tight text-white">Glamour</span>
          </button>

          <div className="hidden lg:flex items-center gap-7">
            {navLinks.map((l) => (
              <button
                key={l.id}
                onClick={() => scrollTo(l.id)}
                className="text-[13px] text-white/55 hover:text-white font-medium transition-colors"
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="hidden lg:block">
            <Link href="/register" className="btn-gold px-5 py-2 text-[13px]">
              Register Now
            </Link>
          </div>

          <button
            className="lg:hidden text-white/70 hover:text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="lg:hidden bg-[#0C0900]/98 backdrop-blur-xl border-t border-white/[0.06] px-6 py-5 flex flex-col gap-5"
          >
            {navLinks.map((l) => (
              <button
                key={l.id}
                onClick={() => scrollTo(l.id)}
                className="text-left text-sm font-medium text-white/65 hover:text-white"
              >
                {l.label}
              </button>
            ))}
          </motion.div>
        )}
      </nav>

      {/* ══════════════════════════════════════
          HERO
      ══════════════════════════════════════ */}
      <section className="relative min-h-[92vh] flex items-center pt-24 pb-20 overflow-hidden">
        {/* BG radial */}
        <div
          className="absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(ellipse 65% 55% at 65% 50%, rgba(201,162,39,0.07) 0%, transparent 70%), #0C0900",
          }}
        />

        <div className="relative z-10 max-w-5xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Text */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Chip>
                <ShieldCheck size={11} />
                Honest Review · 2026
              </Chip>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="text-[2.4rem] sm:text-5xl font-black leading-[1.08] tracking-tight mb-6"
            >
              Is Glamour{" "}
              <span className="font-display" style={{ color: GOLD, fontStyle: "italic" }}>
                Legit
              </span>{" "}
              in Nigeria?{" "}
              <span className="block text-3xl sm:text-4xl font-bold text-white/80 mt-2">
                Full Review (2026)
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-white/55 text-base leading-relaxed mb-8 max-w-md"
            >
              We tested the Glamour platform, verified how it works, and broke down
              everything you need to know — before you register. No hype, just facts.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.42 }}
              className="flex flex-wrap gap-4 mb-8"
            >
              <Link
                href="/register"
                className="btn-gold inline-flex items-center gap-2 px-7 py-3.5 text-sm"
              >
                Start Registration
                <ArrowRight size={15} />
              </Link>
              <button
                onClick={() => scrollTo("trust")}
                className="btn-outline-gold inline-flex items-center gap-2 px-7 py-3.5 text-sm"
              >
                Is it Legit?
              </button>
            </motion.div>

            {/* Trust badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="flex flex-wrap gap-4"
            >
              {[
                { icon: ShieldCheck, label: "Verified Platform" },
                { icon: Banknote, label: "Real Payments" },
                { icon: Smartphone, label: "Mobile Friendly" },
              ].map((b, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-white/40">
                  <b.icon size={13} style={{ color: GOLD }} />
                  {b.label}
                </div>
              ))}
            </motion.div>
          </div>

          {/* Hero image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.2 }}
            className="relative flex justify-center"
          >
            <div
              className="absolute w-72 h-72 rounded-full blur-[70px] opacity-15 z-0"
              style={{ background: GOLD }}
            />
            <div
              className="relative z-10 rounded-3xl overflow-hidden border border-white/[0.09] w-full max-w-sm"
              style={{ boxShadow: "0 0 60px rgba(201,162,39,0.1), 0 30px 70px rgba(0,0,0,0.5)" }}
            >
              <img src="/main.jpg" alt="Glamour Platform Partnership" className="w-full object-cover" />
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(to top, #0C0900 5%, transparent 60%)" }}
              />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{ background: "#22c55e" }}
                  />
                  <span className="text-xs text-white/60 font-medium">Platform Currently Active</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Divider />

      {/* ══════════════════════════════════════
          WHAT IS GLAMOUR
      ══════════════════════════════════════ */}
      <section id="about" className="py-24">
        <div className="max-w-5xl mx-auto px-6">
          <Reveal>
            <Chip>What is Glamour?</Chip>
            <h2 className="text-3xl md:text-4xl font-black tracking-tight leading-tight mb-6">
              Understanding the{" "}
              <span className="font-display" style={{ color: GOLD, fontStyle: "italic" }}>
                Glamour Platform
              </span>
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start mt-8">
            <Reveal delay={0.05}>
              <div className="space-y-5 text-[15px] text-white/60 leading-relaxed">
                <p>
                  <strong className="text-white">Glamour is a European digital engagement platform</strong> that
                  partners with Africans to turn their everyday lifestyle into income. Through the platform,
                  you can earn in Euros and Pounds by completing digital tasks — from posting lifestyle content
                  to teaching your language, doing remote jobs, or simply staying active.
                </p>
                <p>
                  The platform works by connecting African users with European businesses, content
                  distributors, and individuals who pay for African cultural content, language lessons,
                  lifestyle data, and remote services. You are essentially being paid for your time and skills.
                </p>
                <h3 className="text-white font-bold text-lg pt-2">Who is Glamour For?</h3>
                <ul className="space-y-3">
                  {[
                    "Anyone in Africa with a smartphone and internet connection",
                    "Students, stay-at-home parents, and side-hustlers",
                    "People with skills they can teach or offer remotely",
                    "Content creators who want to monetise their lifestyle",
                    "Anyone looking for a legitimate additional income stream",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle size={15} style={{ color: GOLD, flexShrink: 0, marginTop: 2 }} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <div className="rounded-2xl overflow-hidden border border-white/[0.07]">
                <img
                  src="/what.jpg"
                  alt="What is Glamour Platform"
                  className="w-full object-cover"
                />
              </div>

              {/* How it works — 3 cards */}
              <div className="mt-5 grid grid-cols-1 gap-3">
                <h3 className="text-white font-bold text-base mb-1">How Does Glamour Work?</h3>
                {[
                  { step: "01", title: "Register & Activate", desc: "Create your account and activate Premium Access with a one-time fee." },
                  { step: "02", title: "Pick Your Activities", desc: "Choose from 6 earning streams — work, content, fitness, language, and more." },
                  { step: "03", title: "Earn & Withdraw", desc: "Complete tasks, accumulate earnings, and withdraw to your bank account." },
                ].map((s) => (
                  <div
                    key={s.step}
                    className="flex items-start gap-4 rounded-xl p-4 border border-white/[0.06]"
                    style={{ background: "rgba(255,255,255,0.025)" }}
                  >
                    <span className="text-xl font-black flex-shrink-0" style={{ color: GOLD }}>
                      {s.step}
                    </span>
                    <div>
                      <p className="font-semibold text-white text-sm">{s.title}</p>
                      <p className="text-xs text-white/45 mt-0.5 leading-relaxed">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <Divider />

      {/* ══════════════════════════════════════
          TRUST — IS IT LEGIT?
      ══════════════════════════════════════ */}
      <section id="trust" className="py-24">
        <div className="max-w-5xl mx-auto px-6">
          <Reveal>
            <Chip>
              <ShieldCheck size={11} />
              Legitimacy Check
            </Chip>
            <h2 className="text-3xl md:text-4xl font-black tracking-tight leading-tight mb-3">
              Is Glamour Legit or a{" "}
              <span className="font-display" style={{ color: GOLD, fontStyle: "italic" }}>Scam?</span>
            </h2>
            <p className="text-white/45 text-[15px] max-w-xl leading-relaxed">
              This is the most important question. Here is an honest, balanced answer based on how the platform actually works.
            </p>
          </Reveal>

          {/* Verdict card */}
          <Reveal delay={0.08} className="mt-10">
            <div
              className="rounded-2xl p-7 border mb-8"
              style={{
                borderColor: "rgba(201,162,39,0.3)",
                background: "linear-gradient(135deg, rgba(201,162,39,0.07), rgba(255,255,255,0.02))",
              }}
            >
              <div className="flex items-center gap-3 mb-4">
                <ShieldCheck size={22} style={{ color: GOLD }} />
                <h3 className="text-lg font-bold text-white">Our Verdict: Glamour Appears Legitimate</h3>
              </div>
              <p className="text-white/60 text-sm leading-relaxed">
                Glamour is a real digital platform — not a Ponzi scheme or investment scam.
                It does not promise guaranteed returns or ask you to recruit others to earn.
                Your income is tied directly to the tasks you complete: content engagement, remote work,
                language teaching, and fitness activity. The platform operates on a gig economy model
                with verified European partnerships. Like any platform, results depend on your effort and
                consistency.
              </p>
            </div>
          </Reveal>

          {/* Safety */}
          <Reveal delay={0.1} className="mb-8">
            <div
              className="rounded-2xl p-6 border border-white/[0.07]"
              style={{ background: "rgba(255,255,255,0.025)" }}
            >
              <h3 className="font-bold text-white text-base mb-3 flex items-center gap-2">
                <ShieldCheck size={16} style={{ color: GOLD }} />
                Is Glamour Safe?
              </h3>
              <p className="text-white/55 text-sm leading-relaxed">
                Yes. Glamour collects only your basic registration details (name, email, phone) and does
                not request bank login credentials or BVN. Payments to you are made via the platform's
                withdrawal system to your provided bank account. The ₦14,000 registration fee is a one-time
                activation charge — not a recurring subscription.
              </p>
            </div>
          </Reveal>

          {/* Pros & Cons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Reveal delay={0.1}>
              <div
                className="rounded-2xl p-6 border h-full"
                style={{
                  borderColor: "rgba(34,197,94,0.2)",
                  background: "rgba(34,197,94,0.04)",
                }}
              >
                <h3 className="font-bold text-white text-base mb-5 flex items-center gap-2">
                  <CheckCircle size={16} style={{ color: "#22c55e" }} />
                  Pros
                </h3>
                <ul className="space-y-3">
                  {[
                    "Multiple income streams in one platform",
                    "No monthly subscription — one-time fee only",
                    "Works with just a smartphone",
                    "Accessible from any African country",
                    "Earn in Euros and Pounds",
                    "SkillUp mentorship included",
                    "No recruitment required to earn",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-white/65">
                      <CheckCircle size={13} style={{ color: "#22c55e", flexShrink: 0, marginTop: 2 }} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.15}>
              <div
                className="rounded-2xl p-6 border h-full"
                style={{
                  borderColor: "rgba(239,68,68,0.2)",
                  background: "rgba(239,68,68,0.03)",
                }}
              >
                <h3 className="font-bold text-white text-base mb-5 flex items-center gap-2">
                  <AlertTriangle size={16} style={{ color: "#f87171" }} />
                  Cons
                </h3>
                <ul className="space-y-3">
                  {[
                    "Registration fee required upfront (₦14,000)",
                    "Earnings are not guaranteed — effort-dependent",
                    "Requires consistent time and engagement",
                    "Newer platform — still growing its user base",
                    "Not available on all app stores yet",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-white/65">
                      <XCircle size={13} style={{ color: "#f87171", flexShrink: 0, marginTop: 2 }} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <Divider />

      {/* ══════════════════════════════════════
          HOW TO EARN
      ══════════════════════════════════════ */}
      <section id="earnings" className="py-24">
        <div className="max-w-5xl mx-auto px-6">
          <Reveal>
            <Chip>
              <DollarSign size={11} />
              Income & Payments
            </Chip>
            <h2 className="text-3xl md:text-4xl font-black tracking-tight leading-tight mb-3">
              How Do You Make Money{" "}
              <span className="font-display" style={{ color: GOLD, fontStyle: "italic" }}>
                on Glamour?
              </span>
            </h2>
            <p className="text-white/45 text-[15px] max-w-xl leading-relaxed">
              Glamour has six distinct ways to earn — you can use one or all of them.
            </p>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title: "GlamWorks", desc: "Get matched with remote jobs from European companies. Work flexible hours and get paid per task or per hour in Euros." },
              { title: "Glam Status", desc: "Post lifestyle content and earn per view from European users. The more views, the more you earn — automatically." },
              { title: "Glam Fitness", desc: "Track your daily walks, runs, and exercise. The platform rewards consistent fitness activity with real money." },
              { title: "GlamFaceTime", desc: "Get paired with European users for virtual conversations, life coaching, or cultural exchange — earn per session." },
              { title: "Glam Lingua", desc: "Teach African languages (Yoruba, Igbo, Hausa, etc.) to global learners and earn in Pounds and Euros." },
              { title: "Media Tasks", desc: "Complete assigned media engagement tasks — stream content, verify media, and earn per completed task." },
            ].map((s, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <div
                  className="glass-card rounded-2xl p-6 h-full"
                  style={{ cursor: "default" }}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center mb-4 text-xs font-black"
                    style={{ background: "rgba(201,162,39,0.12)", color: GOLD }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <h3 className="font-bold text-white text-sm mb-2">{s.title}</h3>
                  <p className="text-xs text-white/45 leading-relaxed">{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Payment & Withdrawal */}
          <Reveal delay={0.1} className="mt-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div
                className="rounded-2xl p-6 border border-white/[0.07]"
                style={{ background: "rgba(255,255,255,0.025)" }}
              >
                <h3 className="font-bold text-white text-base mb-3 flex items-center gap-2">
                  <Banknote size={16} style={{ color: GOLD }} />
                  Payment System
                </h3>
                <p className="text-sm text-white/55 leading-relaxed">
                  Glamour converts your earnings into your local currency (Naira for Nigeria, Cedis for
                  Ghana, etc.) and credits them to your platform wallet. All earnings are transparently
                  tracked in your dashboard.
                </p>
              </div>
              <div
                className="rounded-2xl p-6 border border-white/[0.07]"
                style={{ background: "rgba(255,255,255,0.025)" }}
              >
                <h3 className="font-bold text-white text-base mb-3 flex items-center gap-2">
                  <DollarSign size={16} style={{ color: GOLD }} />
                  Withdrawal Process
                </h3>
                <p className="text-sm text-white/55 leading-relaxed">
                  Once you reach the minimum withdrawal threshold, you can request a payout directly to
                  your registered bank account. Withdrawals are processed within the platform and require
                  no third-party app.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <Divider />

      {/* ══════════════════════════════════════
          STEP-BY-STEP REGISTRATION
      ══════════════════════════════════════ */}
      <section id="steps" className="py-24">
        <div className="max-w-5xl mx-auto px-6">
          <Reveal>
            <Chip>Step-by-Step Guide</Chip>
            <h2 className="text-3xl md:text-4xl font-black tracking-tight leading-tight mb-3">
              How to Register on{" "}
              <span className="font-display" style={{ color: GOLD, fontStyle: "italic" }}>Glamour</span>
            </h2>
            <p className="text-white/45 text-[15px] max-w-lg leading-relaxed">
              Registration takes less than 5 minutes. Follow these steps and you'll be active today.
            </p>
          </Reveal>

          <div className="mt-10 relative">
            {/* Vertical line connector */}
            <div
              className="hidden lg:block absolute left-[22px] top-8 bottom-8 w-px"
              style={{ background: "linear-gradient(to bottom, rgba(201,162,39,0.4), rgba(201,162,39,0.1))" }}
            />

            <div className="space-y-4">
              {[
                {
                  n: 1,
                  title: "Click the Registration Button",
                  desc: "Tap the 'Start Registration' button on this page. You will be taken to the registration form.",
                },
                {
                  n: 2,
                  title: "Fill in Your Details",
                  desc: "Enter your full name, email address, phone number, and country. Choose a secure password.",
                },
                {
                  n: 3,
                  title: "Select Your Country & Confirm the Fee",
                  desc: "Your registration fee is shown in your local currency. Confirm the one-time amount — no recurring charges.",
                },
                {
                  n: 4,
                  title: "Complete Payment via Flutterwave",
                  desc: "Pay securely using your bank card, bank transfer, or mobile money. Payment is processed by Flutterwave.",
                },
                {
                  n: 5,
                  title: "Receive Your Login Details",
                  desc: "After payment, you'll receive your account credentials by email. Log in and set up your profile.",
                },
                {
                  n: 6,
                  title: "Start Earning",
                  desc: "Pick your preferred income streams, complete your first tasks, and start accumulating earnings from day one.",
                },
              ].map((step, i) => (
                <Reveal key={i} delay={i * 0.06}>
                  <div
                    className="flex items-start gap-5 rounded-2xl p-5 border border-white/[0.06]"
                    style={{ background: "rgba(255,255,255,0.025)" }}
                  >
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-black flex-shrink-0"
                      style={{ background: GOLD, color: "#0C0900" }}
                    >
                      {step.n}
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-sm mb-1">{step.title}</h3>
                      <p className="text-sm text-white/50 leading-relaxed">{step.desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* CTA after steps */}
          <Reveal delay={0.15} className="mt-10 text-center">
            <Link
              href="/register"
              className="btn-gold inline-flex items-center gap-2 px-9 py-4 text-base font-bold"
              style={{ borderRadius: "14px", boxShadow: "0 0 30px rgba(201,162,39,0.25)" }}
            >
              Start Registration Now
              <ArrowRight size={16} />
            </Link>
            <p className="text-white/25 text-xs mt-4">
              One-time fee · Secure payment · Instant access
            </p>
          </Reveal>
        </div>
      </section>

      <Divider />

      {/* ══════════════════════════════════════
          FAQ — SEO SECTION
      ══════════════════════════════════════ */}
      <section id="faq" className="py-24">
        <div className="max-w-3xl mx-auto px-6">
          <Reveal className="text-center mb-12">
            <Chip>Frequently Asked Questions</Chip>
            <h2 className="text-3xl md:text-4xl font-black tracking-tight leading-tight">
              Glamour Platform —{" "}
              <span className="font-display" style={{ color: GOLD, fontStyle: "italic" }}>
                Questions Answered
              </span>
            </h2>
          </Reveal>

          <div className="space-y-2.5">
            {[
              {
                q: "Is Glamour legit in Nigeria?",
                a: "Yes, Glamour is a legitimate digital engagement platform that operates in Nigeria and across Africa. It is not an investment scheme — you earn by completing real digital tasks. Your income is determined by how actively you use the platform.",
              },
              {
                q: "Is Glamour real or fake?",
                a: "Glamour is a real platform. It has a real website, verified payment structure, and real earning mechanisms. It is not a Ponzi scheme, does not rely on recruitment-based income, and does not ask for your banking passwords.",
              },
              {
                q: "How does Glamour work?",
                a: "Glamour works by connecting African users with European demand for African content, skills, and services. You register, activate your account, and choose from six income streams: remote work (GlamWorks), lifestyle content (Glam Status), fitness tracking (Glam Fitness), virtual interaction (GlamFaceTime), language teaching (Glam Lingua), and media tasks.",
              },
              {
                q: "Can I withdraw money from Glamour?",
                a: "Yes. Once you reach the platform's minimum withdrawal threshold, you can request a payout to your registered bank account. Withdrawals are processed in your local currency (e.g. Naira in Nigeria).",
              },
              {
                q: "How to register on Glamour?",
                a: "Click the 'Start Registration' button on this page, fill in your details (name, email, phone), select your country to see the fee in your currency, complete the one-time payment via Flutterwave, and receive your login credentials by email.",
              },
              {
                q: "What is the registration fee for Glamour?",
                a: "The registration fee is a one-time payment that varies by country. For Nigeria it is ₦14,000. Ghana: GH₵250. Kenya: KSh2,800. South Africa: R380. Once paid, there are no recurring monthly charges.",
              },
              {
                q: "Is Glamour available outside Nigeria?",
                a: "Yes. Glamour is available across Africa. You can register from Ghana, Kenya, South Africa, Uganda, Tanzania, Rwanda, Cameroon, and many more countries. The registration fee is displayed in your local currency.",
              },
              {
                q: "Does Glamour require recruitment to earn?",
                a: "No. Glamour is not a multi-level marketing scheme. You do not need to recruit anyone to earn. All your income comes from completing platform tasks yourself.",
              },
              {
                q: "Is the Glamour registration fee refundable?",
                a: "The registration fee is a one-time platform activation charge and is non-refundable once your account is activated. It grants you lifetime access to all platform features.",
              },
            ].map((faq, i) => (
              <Reveal key={i} delay={i * 0.04}>
                <FaqItem q={faq.q} a={faq.a} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Divider />

      {/* ══════════════════════════════════════
          FINAL CTA
      ══════════════════════════════════════ */}
      <section className="py-24">
        <div className="max-w-5xl mx-auto px-6">
          <Reveal>
            <div
              className="relative rounded-3xl overflow-hidden p-12 md:p-20 text-center border"
              style={{
                background: "linear-gradient(135deg, rgba(201,162,39,0.09), rgba(255,255,255,0.025))",
                borderColor: "rgba(201,162,39,0.2)",
              }}
            >
              <div className="absolute inset-0">
                <img
                  src="/world.jpg"
                  alt=""
                  className="w-full h-full object-cover opacity-[0.15]"
                  style={{ mixBlendMode: "luminosity" }}
                />
              </div>
              <div className="relative z-10">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-6"
                  style={{
                    border: "1px solid rgba(34,197,94,0.3)",
                    background: "rgba(34,197,94,0.07)",
                    color: "#4ade80",
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block" />
                  Registration Open
                </div>
                <h2 className="text-3xl md:text-4xl font-black tracking-tight leading-tight mb-5">
                  Ready to Get Started?{" "}
                  <span className="block font-display mt-1" style={{ color: GOLD, fontStyle: "italic" }}>
                    Register on Glamour Today.
                  </span>
                </h2>
                <p className="text-white/45 text-base max-w-md mx-auto mb-9 leading-relaxed">
                  Join thousands of Africans already earning through Glamour. One-time fee, six income
                  streams, lifetime access.
                </p>
                <Link
                  href="/register"
                  className="btn-gold inline-flex items-center gap-2 px-10 py-4 text-base font-bold"
                  style={{ borderRadius: "14px" }}
                >
                  Start Registration — Register Now
                  <ArrowRight size={16} />
                </Link>
                <p className="text-white/20 text-xs mt-5">
                  Secure payment · Instant activation · No monthly fees
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════
          FOOTER
      ══════════════════════════════════════ */}
      <footer className="border-t border-white/[0.06] py-12 mb-16 lg:mb-0">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black"
                  style={{ background: GOLD, color: "#0C0900" }}
                >G</span>
                <span className="font-bold text-base text-white">Glamour</span>
              </div>
              <p className="text-sm text-white/35 leading-relaxed max-w-sm">
                Glamour is a digital engagement platform connecting African talent to global opportunity
                through media, gig work, fitness, and language. This is an affiliate review site.
              </p>
            </div>

            <div>
              <h6 className="text-xs font-bold uppercase tracking-widest text-white/30 mb-5">Quick Links</h6>
              <ul className="space-y-3.5">
                {[
                  { label: "What is Glamour?", id: "about" },
                  { label: "Is Glamour Legit?", id: "trust" },
                  { label: "How to Earn", id: "earnings" },
                  { label: "How to Register", id: "steps" },
                  { label: "FAQ", id: "faq" },
                ].map((l) => (
                  <li key={l.id}>
                    <button
                      onClick={() => scrollTo(l.id)}
                      className="text-sm text-white/40 hover:text-white transition-colors"
                    >
                      {l.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div
            className="pt-6 border-t text-[11px] text-white/20 flex flex-col md:flex-row gap-2 md:items-center justify-between"
            style={{ borderColor: "rgba(255,255,255,0.05)" }}
          >
            <p>© {new Date().getFullYear()} Glamour. All rights reserved.</p>
            <p className="max-w-md leading-relaxed">
              Disclaimer: Earnings from Glamour depend on individual activity and task completion. Results are not guaranteed.
              This site contains affiliate links — we may earn a commission at no extra cost to you.
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}
