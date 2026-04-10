import { useState, useEffect, useRef } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { Link } from "wouter";
import {
  Briefcase, Eye, Activity, Video, Languages, Globe,
  CheckCircle, Menu, X, ArrowRight, ChevronDown, ChevronUp,
  Users, DollarSign, MapPin, Zap,
} from "lucide-react";

const GOLD = "#C9A227";
const GOLD_LIGHT = "#E4BC45";

/* ─── Data ─── */

const features = [
  {
    icon: Briefcase,
    tag: "Remote Work",
    title: "GlamWorks",
    desc: "List your skills and get matched with European companies paying in Euros per hour — flexible, remote, and fully legitimate.",
  },
  {
    icon: Eye,
    tag: "Content Rewards",
    title: "Glam Status",
    desc: "Post moments, memes, and lifestyle updates. Connect with a global audience and earn per view — automatically.",
  },
  {
    icon: Activity,
    tag: "Wellness",
    title: "Glam Fitness",
    desc: "Your daily walks and runs now have a value. Track fitness activity through the platform and unlock daily rewards.",
  },
  {
    icon: Video,
    tag: "Social Earning",
    title: "GlamFaceTime",
    desc: "Get paired with international users for virtual calls — give advice, chat, or support — and earn in Euros for your time.",
  },
  {
    icon: Languages,
    tag: "Language Skills",
    title: "Glam Lingua",
    desc: "Teach Yoruba, Igbo, Hausa or any African language to global learners and earn in Pounds and Euros using Lingua AI.",
  },
  {
    icon: Globe,
    tag: "Accessibility",
    title: "Global Access",
    desc: "Glamour is built for everyone, everywhere. All you need is a phone and a drive to grow. No experience required.",
  },
];

const stats = [
  { icon: Users, value: "40,000+", label: "Active Members" },
  { icon: MapPin, value: "12+", label: "Countries Reached" },
  { icon: DollarSign, value: "€2M+", label: "Paid Out" },
  { icon: Zap, value: "6", label: "Income Streams" },
];

const faqs = [
  {
    q: "What exactly is Glamour?",
    a: "Glamour is a digital ecosystem that rewards your everyday activities — from streaming content and posting lifestyle moments, to remote work and language teaching. It connects African talent with global opportunity.",
  },
  {
    q: "How do I start earning after I register?",
    a: "Once your Premium Access is active, you get immediate entry into all six income streams. Complete your profile, pick your preferred activities, and start earning from day one.",
  },
  {
    q: "Is the ₦14,000 a monthly subscription?",
    a: "No. It is a one-time registration fee that grants you lifetime Premium Access to the full Glamour ecosystem. There are no recurring charges.",
  },
  {
    q: "How are payments made to me?",
    a: "Earnings are converted to Naira and sent directly to your registered bank account. Withdrawals are processed seamlessly within the platform.",
  },
  {
    q: "Is Glamour available outside Nigeria?",
    a: "Yes. Glamour is open to anyone in Africa and beyond. Earnings are converted based on your country's currency rate.",
  },
];

const includedItems = [
  "Full access to all 6 income streams",
  "GlamWorks remote job matching",
  "Daily Glam Status reward tasks",
  "Glam Fitness activity tracker",
  "SkillUp mentorship & training",
  "24/7 dedicated member support",
  "Lifetime platform access — no renewals",
];

/* ─── Helpers ─── */

function useReveal(delay = 0) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return { ref, inView, delay };
}

function Reveal({
  children,
  delay = 0,
  className = "",
  y = 24,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  const { ref, inView } = useReveal(delay);
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ─── Component ─── */

export default function Home() {
  const [navSolid, setNavSolid] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const imageOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0.3]);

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
    { label: "Features", id: "features" },
    { label: "Pricing", id: "pricing" },
    { label: "FAQ", id: "faq" },
  ];

  return (
    <div className="min-h-screen bg-[#0C0900] text-white overflow-x-hidden">

      {/* ───────────── NAVBAR ───────────── */}
      <nav
        style={{ transition: "background 0.4s ease, border-color 0.4s ease" }}
        className={`fixed top-0 left-0 right-0 z-50 ${
          navSolid
            ? "bg-[#0C0900]/90 backdrop-blur-xl border-b border-white/[0.07]"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2.5 group"
          >
            <span
              className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black"
              style={{ background: GOLD, color: "#0C0900" }}
            >
              G
            </span>
            <span className="text-white font-semibold text-base tracking-tight">Glamour</span>
          </button>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((l) => (
              <button
                key={l.id}
                onClick={() => scrollTo(l.id)}
                className="text-[13px] text-white/60 hover:text-white font-medium transition-colors"
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-3">
            <Link
              href="/register"
              className="btn-gold px-5 py-2 text-[13px]"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile */}
          <div className="lg:hidden flex items-center gap-3">
            <Link href="/register" className="btn-gold px-4 py-1.5 text-xs">
              Join Now
            </Link>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="w-8 h-8 flex items-center justify-center text-white/70 hover:text-white"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-[#0C0900]/98 backdrop-blur-xl border-t border-white/[0.06] px-6 py-5 flex flex-col gap-5"
          >
            {navLinks.map((l) => (
              <button
                key={l.id}
                onClick={() => scrollTo(l.id)}
                className="text-left text-sm font-medium text-white/70 hover:text-white transition-colors"
              >
                {l.label}
              </button>
            ))}
          </motion.div>
        )}
      </nav>

      {/* ───────────── HERO ───────────── */}
      <section
        ref={heroRef}
        id="hero"
        className="relative min-h-screen flex items-center overflow-hidden"
      >
        {/* Background gradient */}
        <div
          className="absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 60% at 70% 50%, rgba(201,162,39,0.07) 0%, transparent 70%), #0C0900",
          }}
        />

        {/* Subtle horizontal rule */}
        <div
          className="absolute bottom-0 left-0 right-0 h-px z-10"
          style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)" }}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-2 gap-10 items-center pt-24 pb-16">

          {/* Left — Text */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <span className="section-chip mb-7">
                <span className="w-1.5 h-1.5 rounded-full bg-gold inline-block" style={{ background: GOLD }} />
                Official Affiliate Portal
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="text-[2.6rem] sm:text-5xl md:text-[3.4rem] font-black leading-[1.06] tracking-tight mb-6"
            >
              Turn Your{" "}
              <span
                className="font-display block not-italic"
                style={{
                  color: GOLD,
                  fontStyle: "italic",
                  lineHeight: 1.1,
                }}
              >
                Daily Life
              </span>
              Into Global Income.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.35 }}
              className="text-white/55 text-base leading-relaxed max-w-md mb-9"
            >
              Glamour connects African talent to European opportunity — through remote work,
              content creation, fitness tracking, and language exchange. One platform, six
              income streams, zero monthly fees.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.48 }}
              className="flex flex-wrap gap-4"
            >
              <Link
                href="/register"
                className="btn-gold inline-flex items-center gap-2 px-7 py-3.5 text-sm"
              >
                Start Earning Today
                <ArrowRight size={15} />
              </Link>
              <button
                onClick={() => scrollTo("about")}
                className="btn-outline-gold inline-flex items-center gap-2 px-7 py-3.5 text-sm"
              >
                Learn More
              </button>
            </motion.div>

            {/* Trust line */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="text-xs text-white/30 mt-7"
            >
              One-time ₦14,000 registration · No monthly fees · Lifetime access
            </motion.p>
          </div>

          {/* Right — Image */}
          <motion.div
            style={{ y: imageY, opacity: imageOpacity }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex items-center justify-center"
          >
            {/* Glow ring behind image */}
            <div
              className="absolute w-[340px] h-[340px] rounded-full blur-[80px] opacity-20 z-0"
              style={{ background: `radial-gradient(circle, ${GOLD}, transparent 70%)` }}
            />

            {/* Image card */}
            <div
              className="relative z-10 rounded-3xl overflow-hidden border border-white/10 shadow-2xl w-full max-w-sm mx-auto"
              style={{ boxShadow: `0 0 60px rgba(201,162,39,0.12), 0 30px 80px rgba(0,0,0,0.6)` }}
            >
              <img
                src="/main.jpg"
                alt="Glamour — Global Partnership"
                className="w-full h-auto object-cover"
                style={{ background: "#0C0900" }}
              />
              {/* Overlay gradient at bottom */}
              <div
                className="absolute inset-x-0 bottom-0 h-28"
                style={{ background: "linear-gradient(to top, #0C0900, transparent)" }}
              />
            </div>

            {/* Floating badge */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
              className="absolute bottom-6 left-0 z-20 glass-card rounded-2xl px-5 py-3.5 flex items-center gap-3 border"
              style={{ borderColor: "rgba(201,162,39,0.25)", background: "rgba(12,9,0,0.85)" }}
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(201,162,39,0.15)", border: `1px solid ${GOLD}40` }}
              >
                <DollarSign size={16} style={{ color: GOLD }} />
              </div>
              <div>
                <p className="text-xs text-white/40 leading-none mb-0.5">Platform Earnings</p>
                <p className="text-sm font-bold text-white leading-none">€2,000,000+ paid out</p>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-white/25 text-[10px] uppercase tracking-widest"
        >
          <span>Scroll</span>
          <motion.div
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          >
            <ChevronDown size={14} />
          </motion.div>
        </motion.div>
      </section>

      {/* ───────────── STATS BAR ───────────── */}
      <section className="border-y border-white/[0.06]" style={{ background: "rgba(255,255,255,0.02)" }}>
        <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <div className="flex flex-col items-center text-center gap-2">
                <s.icon size={18} style={{ color: GOLD, opacity: 0.8 }} />
                <p className="text-2xl font-black text-white tracking-tight">{s.value}</p>
                <p className="text-[11px] text-white/40 uppercase tracking-widest">{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────────── ABOUT ───────────── */}
      <section id="about" className="py-28 overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Left — text */}
          <Reveal>
            <span className="section-chip mb-6">Who We Are</span>
            <h2 className="text-3xl md:text-4xl font-black leading-tight tracking-tight mb-6">
              A New Way to Earn, <br />
              <span className="font-display" style={{ color: GOLD, fontStyle: "italic" }}>
                Built for Africa.
              </span>
            </h2>
            <div className="space-y-4 text-white/55 text-[15px] leading-relaxed">
              <p>
                Glamour is a digital engagement ecosystem that rewards real activity. It was built
                on a simple belief: your time online has value — and you deserve to see it paid back
                to you in hard currency.
              </p>
              <p>
                Through partnerships with artists, record labels, European businesses, and content
                distributors, Glamour creates a bridge between African talent and global demand.
                Every task you complete is a verifiable contribution that earns you real Euros.
              </p>
              <p className="text-white/80 font-medium">
                This isn't a gimmick. It's a carefully built infrastructure — combining media,
                gig work, fitness, language, and lifestyle — all on a single platform powered
                by your phone.
              </p>
            </div>

            <div className="mt-8">
              <Link href="/register" className="btn-gold inline-flex items-center gap-2 px-6 py-3 text-sm">
                Join the Movement <ArrowRight size={14} />
              </Link>
            </div>
          </Reveal>

          {/* Right — visual block */}
          <Reveal delay={0.15} className="relative">
            <div className="relative">
              {/* Background glow */}
              <div
                className="absolute inset-0 rounded-3xl blur-3xl opacity-10"
                style={{ background: GOLD }}
              />

              {/* Main visual card */}
              <div
                className="relative rounded-3xl overflow-hidden border border-white/[0.08]"
                style={{ background: "rgba(255,255,255,0.03)" }}
              >
                <img
                  src="/main.jpg"
                  alt="Global Partnership"
                  className="w-full object-cover opacity-70"
                  style={{ mixBlendMode: "luminosity" }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(201,162,39,0.15) 0%, transparent 50%, rgba(12,9,0,0.6) 100%)",
                  }}
                />
                <div className="absolute inset-0 flex flex-col justify-end p-8">
                  <p className="font-display text-3xl text-white font-semibold leading-tight" style={{ fontStyle: "italic" }}>
                    "Your skills. <span style={{ color: GOLD }}>Their demand.</span> Your earnings."
                  </p>
                </div>
              </div>

              {/* Small stat pill */}
              <div
                className="absolute -top-4 -right-4 rounded-2xl px-5 py-3 flex items-center gap-2 border"
                style={{
                  background: "rgba(12,9,0,0.92)",
                  borderColor: "rgba(201,162,39,0.3)",
                  backdropFilter: "blur(16px)",
                }}
              >
                <span className="text-2xl font-black" style={{ color: GOLD }}>6</span>
                <span className="text-xs text-white/50 leading-tight">Income<br />Streams</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────────── FEATURES ───────────── */}
      <section id="features" className="py-28 border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto px-6">

          <Reveal className="mb-16 max-w-2xl">
            <span className="section-chip mb-6">The Ecosystem</span>
            <h2 className="text-3xl md:text-4xl font-black leading-tight tracking-tight mb-4">
              Six Ways to Earn —{" "}
              <span className="font-display" style={{ color: GOLD, fontStyle: "italic" }}>All on One Platform.</span>
            </h2>
            <p className="text-white/45 text-[15px] leading-relaxed">
              Each stream is designed to fit naturally into your daily routine. Pick one or use all six — your earnings compound.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <Reveal key={i} delay={i * 0.07}>
                <Link href="/register" className="block h-full">
                  <div className="glass-card rounded-2xl p-7 h-full cursor-pointer group">
                    {/* Number + icon row */}
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-[11px] font-bold text-white/20 tracking-widest uppercase">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                        style={{ background: "rgba(201,162,39,0.12)", border: "1px solid rgba(201,162,39,0.2)" }}
                      >
                        <f.icon size={18} style={{ color: GOLD }} />
                      </div>
                    </div>

                    {/* Tag */}
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-2 block">
                      {f.tag}
                    </span>

                    <h3 className="text-lg font-bold text-white mb-3">{f.title}</h3>
                    <p className="text-sm text-white/45 leading-relaxed">{f.desc}</p>

                    {/* CTA link */}
                    <div
                      className="mt-6 flex items-center gap-1.5 text-xs font-semibold transition-all duration-200 group-hover:gap-2.5"
                      style={{ color: GOLD }}
                    >
                      Start earning
                      <ArrowRight size={12} />
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── PRICING ───────────── */}
      <section id="pricing" className="py-28 border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto px-6">
          <Reveal className="text-center mb-16">
            <span className="section-chip mb-6">Membership</span>
            <h2 className="text-3xl md:text-4xl font-black leading-tight tracking-tight mb-4">
              One Fee. Lifetime{" "}
              <span className="font-display" style={{ color: GOLD, fontStyle: "italic" }}>Access.</span>
            </h2>
            <p className="text-white/45 text-[15px] max-w-md mx-auto leading-relaxed">
              Pay once and unlock every feature Glamour offers — forever. No subscriptions, no hidden charges.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="max-w-lg mx-auto">
              <div
                className="relative rounded-3xl overflow-hidden border"
                style={{
                  borderColor: "rgba(201,162,39,0.35)",
                  background: "linear-gradient(145deg, rgba(201,162,39,0.06) 0%, rgba(255,255,255,0.02) 100%)",
                  boxShadow: "0 0 80px rgba(201,162,39,0.08), 0 30px 60px rgba(0,0,0,0.5)",
                }}
              >
                {/* Top badge */}
                <div
                  className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest"
                  style={{ background: GOLD, color: "#0C0900" }}
                >
                  Recommended
                </div>

                <div className="p-10 pt-12">
                  <h3 className="text-xl font-bold text-white mb-1 text-center">Premium Access</h3>
                  <p className="text-center text-white/35 text-xs mb-8">One-time payment · Lifetime access · Everything included</p>

                  {/* Price */}
                  <div className="text-center mb-10">
                    <div className="flex items-start justify-center gap-1">
                      <span className="text-2xl font-bold mt-2" style={{ color: GOLD }}>₦</span>
                      <span className="text-7xl font-black text-white leading-none">14,000</span>
                    </div>
                    <p className="text-white/30 text-xs mt-2">No recurring charges. Ever.</p>
                  </div>

                  {/* Divider */}
                  <div className="divider mb-8" />

                  {/* Included items */}
                  <ul className="space-y-4 mb-10">
                    {includedItems.map((item, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm">
                        <span
                          className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ background: "rgba(201,162,39,0.15)" }}
                        >
                          <CheckCircle size={12} style={{ color: GOLD }} />
                        </span>
                        <span className="text-white/75">{item}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/register"
                    className="btn-gold block w-full text-center py-4 text-[15px] font-bold"
                    style={{ borderRadius: "14px" }}
                  >
                    Get Premium Access
                  </Link>

                  <p className="text-center text-white/25 text-[11px] mt-5">
                    Secure payment via Flutterwave · Instant activation
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────────── FAQ ───────────── */}
      <section id="faq" className="py-28 border-t border-white/[0.06]">
        <div className="max-w-3xl mx-auto px-6">
          <Reveal className="text-center mb-14">
            <span className="section-chip mb-6">Common Questions</span>
            <h2 className="text-3xl md:text-4xl font-black leading-tight tracking-tight">
              Everything You <br />
              <span className="font-display" style={{ color: GOLD, fontStyle: "italic" }}>Need to Know.</span>
            </h2>
          </Reveal>

          <div className="space-y-2.5">
            {faqs.map((faq, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <div
                  className="rounded-2xl overflow-hidden border cursor-pointer transition-colors duration-200"
                  style={{
                    borderColor: openFaq === i ? "rgba(201,162,39,0.3)" : "rgba(255,255,255,0.06)",
                    background: openFaq === i ? "rgba(201,162,39,0.04)" : "rgba(255,255,255,0.025)",
                  }}
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <div className="flex items-center justify-between px-6 py-5 gap-4">
                    <span className="text-sm font-semibold text-white leading-snug">{faq.q}</span>
                    <span className="flex-shrink-0" style={{ color: openFaq === i ? GOLD : "rgba(255,255,255,0.3)" }}>
                      {openFaq === i ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </span>
                  </div>
                  {openFaq === i && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      transition={{ duration: 0.25 }}
                    >
                      <div
                        className="px-6 pb-5 text-sm text-white/50 leading-relaxed border-t"
                        style={{ borderColor: "rgba(201,162,39,0.12)" }}
                      >
                        <div className="pt-4">{faq.a}</div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── FINAL CTA ───────────── */}
      <section className="py-28 border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto px-6">
          <Reveal>
            <div
              className="relative rounded-3xl overflow-hidden p-14 md:p-20 text-center"
              style={{
                background: "linear-gradient(135deg, rgba(201,162,39,0.1) 0%, rgba(255,255,255,0.03) 50%, rgba(201,162,39,0.06) 100%)",
                border: "1px solid rgba(201,162,39,0.2)",
                boxShadow: "0 0 80px rgba(201,162,39,0.06)",
              }}
            >
              {/* Background image */}
              <div className="absolute inset-0 overflow-hidden rounded-3xl">
                <img
                  src="/main.jpg"
                  alt=""
                  className="w-full h-full object-cover object-center opacity-[0.07]"
                  style={{ mixBlendMode: "luminosity" }}
                />
              </div>

              <div className="relative z-10">
                <span className="section-chip mb-7">Ready to Begin?</span>
                <h2 className="text-3xl md:text-5xl font-black leading-tight tracking-tight mb-6">
                  Your Income Journey <br />
                  <span className="font-display" style={{ color: GOLD, fontStyle: "italic" }}>
                    Starts with One Step.
                  </span>
                </h2>
                <p className="text-white/45 text-base max-w-md mx-auto mb-10 leading-relaxed">
                  Thousands of people are already earning through Glamour. Register now and unlock all six income streams — today.
                </p>
                <Link
                  href="/register"
                  className="btn-gold inline-flex items-center gap-2 px-9 py-4 text-base"
                >
                  Get Started — ₦14,000
                  <ArrowRight size={16} />
                </Link>
                <p className="text-white/25 text-xs mt-5">Secure · One-time fee · Instant access</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────────── FOOTER ───────────── */}
      <footer className="border-t border-white/[0.06] py-14">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
            {/* Brand */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black"
                  style={{ background: GOLD, color: "#0C0900" }}
                >
                  G
                </span>
                <span className="font-semibold text-base text-white">Glamour</span>
              </div>
              <p className="text-sm text-white/35 leading-relaxed max-w-xs">
                A digital ecosystem connecting African talent to global opportunity — through media, work, fitness, and skills.
              </p>
            </div>

            {/* Platform */}
            <div>
              <h6 className="text-xs font-semibold uppercase tracking-widest text-white/30 mb-5">Platform</h6>
              <ul className="space-y-3.5">
                {[
                  { label: "About", id: "about" },
                  { label: "Features", id: "features" },
                  { label: "Pricing", id: "pricing" },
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

            {/* Join */}
            <div>
              <h6 className="text-xs font-semibold uppercase tracking-widest text-white/30 mb-5">Join</h6>
              <p className="text-sm text-white/40 mb-5 leading-relaxed">
                One-time ₦14,000 · Lifetime access · Start today.
              </p>
              <Link href="/register" className="btn-gold inline-block px-5 py-2.5 text-sm">
                Register Now
              </Link>
            </div>
          </div>

          <div className="divider mb-8" />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-[11px] text-white/25">
            <p>© {new Date().getFullYear()} Glamour. All rights reserved.</p>
            <p className="max-w-md text-center md:text-right leading-relaxed">
              Glamour is a legitimate digital engagement and gig platform. Earnings depend on individual activity and task completion. Results are not guaranteed.
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}
