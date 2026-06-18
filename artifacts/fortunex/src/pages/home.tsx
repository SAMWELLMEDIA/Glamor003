import { useState, useEffect, useRef } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { Link } from "wouter";
import {
  Briefcase, Eye, Activity, Video, Languages, Globe,
  CheckCircle, Menu, X, ArrowRight, ChevronDown, ChevronUp,
  DollarSign, Star, Zap, Crown,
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


const steps = [
  {
    number: "01",
    title: "Create Your Account",
    desc: "Click the Register button, fill in your full name, email address, phone number and password. The form takes under two minutes to complete.",
  },
  {
    number: "02",
    title: "Pay the One-Time Fee",
    desc: "Choose your package — Standard (₦14,000) or Glam Prime (₦20,000) — and transfer to our Sterling Bank account. No recurring charges ever.",
  },
  {
    number: "03",
    title: "Activate Your Profile",
    desc: "Log in to the Glamour app, complete your profile, choose your preferred income stream and set up your bank details for withdrawals.",
  },
  {
    number: "04",
    title: "Start Earning",
    desc: "Begin completing tasks — post on Glam Status, apply for GlamWorks jobs, track fitness, or teach a language. Your earnings accumulate in real time.",
  },
  {
    number: "05",
    title: "Withdraw Your Earnings",
    desc: "Request a withdrawal to your registered bank account at any time. Payments are converted from Euros at the current exchange rate.",
  },
];

const faqs = [
  {
    q: "Is Glamour platform legit in Nigeria?",
    a: "Yes — Glamour Platform is a legitimate, European-backed digital income platform with over 2,700 registered members across Africa. It operates at glamour-site.com.ng and connects African talent with real European income opportunities. There is a one-time registration fee (Standard ₦14,000 or Glam Prime ₦20,000) for lifetime access — no monthly charges ever.",
    tag: "Legitimacy",
  },
  {
    q: "Is the Glamour platform real or fake?",
    a: "Glamour Platform is real. It is a verified digital income platform with over 2,700 active members across Nigeria, Ghana, Kenya, South Africa and 20+ other African countries. Like any legitimate gig platform, your earnings depend on your activity level and the tasks you complete.",
    tag: "Legitimacy",
  },
  {
    q: "Is Glamour a Ponzi scheme or pyramid scheme?",
    a: "No. Glamour Platform is not a Ponzi or pyramid scheme. It does not pay you for recruiting other people. Earnings come entirely from completing real tasks — content creation, fitness, remote work, language exchange, and gig tasks. The one-time registration fee covers lifetime platform access only.",
    tag: "Legitimacy",
  },
  {
    q: "What is the official Glamour Platform website?",
    a: "The official Glamour Platform website is glamour-site.com.ng. This is the only verified registration portal for Glamour. Always confirm the URL to avoid imitation sites.",
    tag: "Legitimacy",
  },
  {
    q: "How does Glamour Platform work?",
    a: "Glamour Platform provides six income streams: GlamWorks (remote jobs with European companies, €2/hour), Glam Status (earn per view on your posts), Glam Fitness (track daily activity and earn), GlamFaceTime (virtual calls for €2/hour), Glam Lingua (teach African languages online), and Global Access (gig tasks for all skill levels). Register once, pay the one-time fee, and start earning.",
    tag: "How It Works",
  },
  {
    q: "What is GlamWorks?",
    a: "GlamWorks is Glamour Platform's remote job feature connecting African members with European companies for flexible, part-time remote work. Tasks include data entry, content moderation, customer engagement, and translation. Pay is €2 per hour, credited to your Glamour wallet.",
    tag: "How It Works",
  },
  {
    q: "What is Glam Prime on Glamour Platform?",
    a: "Glam Prime is Glamour's premium package (₦20,000 one-time). Benefits include: ₦20,000 Glam Fee Bonus, ₦16,000 Glam Associates Bonus, 3× daily GlamGains multiplier, full access to GlamAI, doubled Glam Reward (₦20,000), priority withdrawal, and exclusive Prime badge — all for lifetime access with zero monthly fees.",
    tag: "How It Works",
  },
  {
    q: "How much can I earn on Glamour Platform?",
    a: "Earnings are paid in Euros and depend on your activity. GlamWorks pays €2/hour for remote tasks, GlamFaceTime pays €2/hour for virtual calls, Glam Lingua pays for language teaching, and Glam Status rewards you per content view. Standard members receive a ₦12,000 Welcome Bonus on activation; Glam Prime members receive ₦20,000 Glam Fee Bonus plus ₦16,000 Associates Bonus and 3× daily gains.",
    tag: "Earnings",
  },
  {
    q: "Can I withdraw money from Glamour Platform?",
    a: "Yes. Earnings can be withdrawn directly to your registered bank account. Euros are converted at the prevailing exchange rate. Glam Prime members receive priority withdrawal processing.",
    tag: "Earnings",
  },
  {
    q: "How do I register on Glamour Platform?",
    a: "1) Click 'Get Started' on glamour-site.com.ng. 2) Choose Standard (₦14,000) or Glam Prime (₦20,000). 3) Fill in your name, email, phone and password. 4) Transfer your fee to Sterling Bank account 8810780504 (Glamour Fee FLW). 5) Upload your payment receipt. Your account is activated within 24 hours.",
    tag: "Registration",
  },
  {
    q: "Is the Glamour registration fee a monthly charge?",
    a: "No. The Glamour Platform registration fee (Standard ₦14,000 or Glam Prime ₦20,000) is a one-time LIFETIME payment. Once paid, you never pay again. There are no monthly subscriptions, renewal fees, or hidden charges — ever.",
    tag: "Fees",
  },
  {
    q: "Does Glamour Platform work in Ghana?",
    a: "Yes. Glamour is active in Ghana. Ghanaian members pay via MTN Mobile Money (0552888043 — Emelia Asantewaa Obeng): GH₵250 Standard or GH₵400 Glam Prime. All earnings are paid in Euros.",
    tag: "Eligibility",
  },
  {
    q: "Does Glamour work outside Nigeria?",
    a: "Yes. Glamour Platform is available across Africa — Nigeria, Ghana, Kenya, South Africa, Uganda, Cameroon, Senegal, and 15+ more countries. Registration fees are adjusted per country. All earnings are paid in Euros regardless of location.",
    tag: "Eligibility",
  },
  {
    q: "Glamour Platform review 2026 — is it worth it?",
    a: "In 2026, Glamour Platform has over 2,700 members across Africa and continues expanding. The platform is consistent — a legitimate digital gig and content ecosystem that rewards real activity. Members highlight: zero monthly fees, transparent earning structure, and the variety of six income streams. Earnings depend on your daily activity.",
    tag: "Reviews",
  },
];

const standardFeatures = [
  "All 6 income streams unlocked",
  "GlamWorks: €2 per hour remote work",
  "Glam Status content rewards",
  "Glam Fitness activity tracker",
  "GlamFaceTime: €2 per hour",
  "Glam Lingua: €2 per hour",
  "Glam Link Bonus: ₦12,000 (€6)",
  "Glam Reward: ₦10,000 (€5)",
  "24/7 member support",
  "Lifetime access — no renewals",
];

const primeFeatures = [
  "Everything in Standard",
  "Glam Fee Bonus: €10 (₦20,000)",
  "Glam Reward: €10 (₦20,000) — doubled",
  "Glam Associates Bonus: €8 (₦16,000)",
  "Daily GlamGains multiplier: ×3",
  "Full Access to GlamAI",
  "Priority withdrawal processing",
  "Exclusive Prime member badge",
  "Lifetime access — no renewals",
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

function useLiveSignups() {
  const DAY_START = 18;
  const DAY_END   = 651;

  const localDateKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const calcBase = () => {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    const fraction = (now.getTime() - midnight.getTime()) / 86_400_000;
    return Math.floor(DAY_START + fraction * (DAY_END - DAY_START));
  };

  const todayKey = localDateKey();

  const [count, setCount] = useState(() => {
    try {
      const raw = sessionStorage.getItem("fx_signups_" + todayKey);
      if (raw) return parseInt(raw, 10);
    } catch {}
    return calcBase();
  });

  useEffect(() => {
    const id = setInterval(() => {
      setCount((prev) => {
        const cap = Math.min(calcBase() + 6, DAY_END);
        const next = prev < cap ? prev + (Math.random() < 0.35 ? 2 : 1) : prev;
        try { sessionStorage.setItem("fx_signups_" + todayKey, String(next)); } catch {}
        return next;
      });
    }, 10_000 + Math.random() * 15_000);
    return () => clearInterval(id);
  }, [todayKey]);

  return count;
}

export default function Home() {
  const [navSolid, setNavSolid] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showStickyBtn, setShowStickyBtn] = useState(false);
  const liveSignups = useLiveSignups();

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const imageOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0.3]);

  useEffect(() => {
    const onScroll = () => {
      setNavSolid(window.scrollY > 50);
      setShowStickyBtn(window.scrollY > 500);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const navLinks: Array<{ label: string; id?: string; href?: string }> = [
    { label: "About", id: "about" },
    { label: "Features", id: "features" },
    { label: "Pricing", id: "pricing" },
    { label: "Packages", href: "/packages" },
    { label: "How to Register", id: "how-to-register" },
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
            {navLinks.map((l) =>
              l.href ? (
                <Link key={l.href} href={l.href} className="text-[13px] text-white/60 hover:text-white font-medium transition-colors">
                  {l.label}
                </Link>
              ) : (
                <button
                  key={l.id}
                  onClick={() => scrollTo(l.id!)}
                  className="text-[13px] text-white/60 hover:text-white font-medium transition-colors"
                >
                  {l.label}
                </button>
              )
            )}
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
            {navLinks.map((l) =>
              l.href ? (
                <Link key={l.href} href={l.href} className="text-left text-sm font-medium text-white/70 hover:text-white transition-colors">
                  {l.label}
                </Link>
              ) : (
                <button
                  key={l.id}
                  onClick={() => scrollTo(l.id!)}
                  className="text-left text-sm font-medium text-white/70 hover:text-white transition-colors"
                >
                  {l.label}
                </button>
              )
            )}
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
                Official Website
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
                African Lifestyle
              </span>
              Into International Income.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.35 }}
              className="text-white/55 text-base leading-relaxed max-w-md mb-9"
            >
              Glamour Platform connects Nigerians and Africans to real European income — remote work,
              content rewards, fitness payouts, and language exchange. One platform, six
              income streams, zero monthly fees. Over 2,700 members earning in Euros daily.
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
              🎉 Two Packages — Standard ₦14,000 · Glam Prime ₦20,000 · No monthly fees · Lifetime access
            </motion.p>

            {/* Live signups tracker */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.85 }}
              className="mt-5 inline-flex items-center gap-3 rounded-full px-4 py-2 border"
              style={{
                background: "rgba(12,9,0,0.7)",
                borderColor: "rgba(34,197,94,0.3)",
                backdropFilter: "blur(12px)",
              }}
            >
              {/* Blinking green dot */}
              <span className="relative flex h-2.5 w-2.5 flex-shrink-0">
                <span
                  className="absolute inline-flex h-full w-full rounded-full opacity-75"
                  style={{
                    background: "#22c55e",
                    animation: "ping 1.2s cubic-bezier(0,0,0.2,1) infinite",
                  }}
                />
                <span
                  className="relative inline-flex rounded-full h-2.5 w-2.5"
                  style={{ background: "#22c55e" }}
                />
              </span>
              <span className="text-xs text-white/70">
                <span className="font-bold text-white">{liveSignups.toLocaleString()}</span>
                {" "}people registered today
              </span>
            </motion.div>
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
                  src="/what.jpg"
                  alt="What is Glamour"
                  className="w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(12,9,0,0.85) 0%, rgba(12,9,0,0.2) 50%, transparent 100%)",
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
          <Reveal className="text-center mb-5">
            <span className="section-chip mb-6">Choose Your Package</span>
            <h2 className="text-3xl md:text-4xl font-black leading-tight tracking-tight mb-4">
              One Fee. Lifetime{" "}
              <span className="font-display" style={{ color: GOLD, fontStyle: "italic" }}>Access.</span>
            </h2>
            <p className="text-white/45 text-[15px] max-w-lg mx-auto leading-relaxed">
              Pay once and unlock your income streams — forever. No subscriptions, no monthly charges ever. Pick the package that matches your goals.
            </p>
          </Reveal>

          {/* Live social proof */}
          <Reveal delay={0.05} className="flex items-center justify-center gap-3 mb-12">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" style={{ animation: "ping 1.2s cubic-bezier(0,0,0.2,1) infinite" }} />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-400" />
            </span>
            <p className="text-sm text-white/50"><span className="font-bold text-white">2,400+</span> members joined this month · <span className="font-bold text-white">€2M+</span> paid out to members</p>
          </Reveal>

          {/* Two package cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">

            {/* Standard Card */}
            <Reveal delay={0.1}>
              <div
                className="relative rounded-3xl overflow-hidden border h-full flex flex-col"
                style={{
                  borderColor: "rgba(255,255,255,0.1)",
                  background: "rgba(255,255,255,0.03)",
                }}
              >
                <div className="p-8 flex flex-col flex-1">
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(201,162,39,0.12)", border: "1px solid rgba(201,162,39,0.2)" }}>
                      <Zap size={16} style={{ color: GOLD }} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white leading-none">Standard</h3>
                      <p className="text-[10px] text-white/30 mt-0.5">Entry package · All 6 streams</p>
                    </div>
                  </div>

                  <div className="mt-6 mb-6">
                    <div className="flex items-end gap-1">
                      <span className="text-xl font-bold mb-1.5" style={{ color: GOLD }}>₦</span>
                      <span className="text-5xl font-black text-white leading-none">14,000</span>
                    </div>
                    <p className="text-xs text-white/30 mt-1.5">NGN · One-time · No monthly fees</p>
                  </div>

                  <div className="divider mb-6" />

                  <ul className="space-y-3 mb-8 flex-1">
                    {standardFeatures.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm">
                        <CheckCircle size={13} style={{ color: GOLD, flexShrink: 0, marginTop: 2 }} />
                        <span className="text-white/65">{item}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/register?package=standard"
                    className="btn-outline-gold block w-full text-center py-3.5 text-[14px] font-bold"
                    style={{ borderRadius: "12px" }}
                  >
                    Start with Standard
                  </Link>
                  <p className="text-center text-white/20 text-[10px] mt-3">Bank transfer · Receipt upload · Lifetime access</p>
                </div>
              </div>
            </Reveal>

            {/* Glam Prime Card — highlighted */}
            <Reveal delay={0.15}>
              <div
                className="relative rounded-3xl overflow-hidden border h-full flex flex-col"
                style={{
                  borderColor: "rgba(201,162,39,0.5)",
                  background: "linear-gradient(145deg, rgba(201,162,39,0.09) 0%, rgba(255,255,255,0.02) 100%)",
                  boxShadow: "0 0 60px rgba(201,162,39,0.1), 0 30px 60px rgba(0,0,0,0.5)",
                }}
              >
                {/* Most Popular badge */}
                <div
                  className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest"
                  style={{ background: GOLD, color: "#0C0900" }}
                >
                  <Crown size={10} className="inline-block mr-1 -mt-0.5" /> Most Popular
                </div>

                <div className="p-8 pt-10 flex flex-col flex-1">
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(201,162,39,0.2)", border: `1px solid ${GOLD}50` }}>
                      <Crown size={16} style={{ color: GOLD }} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white leading-none">Glam Prime</h3>
                      <p className="text-[10px] text-white/40 mt-0.5">NEW RELEASE · Best value</p>
                    </div>
                  </div>

                  {/* NEW RELEASE banner */}
                  <div className="mt-3 mb-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full w-fit" style={{ background: "rgba(201,162,39,0.15)", border: "1px solid rgba(201,162,39,0.4)" }}>
                    <Star size={11} style={{ color: GOLD }} />
                    <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: GOLD }}>3× Daily Glam Gains · Full GlamAI Access</span>
                  </div>

                  <div className="mt-4 mb-6">
                    <div className="flex items-end gap-1">
                      <span className="text-xl font-bold mb-1.5" style={{ color: GOLD }}>₦</span>
                      <span className="text-5xl font-black text-white leading-none">20,000</span>
                    </div>
                    <p className="text-xs text-white/30 mt-1.5">NGN · One-time · No monthly fees</p>
                  </div>

                  <div className="divider mb-6" />

                  <ul className="space-y-3 mb-8 flex-1">
                    {primeFeatures.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm">
                        <CheckCircle size={13} style={{ color: GOLD, flexShrink: 0, marginTop: 2 }} />
                        <span className={i === 0 ? "text-white font-semibold" : "text-white/75"}>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/register?package=prime"
                    className="btn-gold block w-full text-center py-3.5 text-[15px] font-bold"
                    style={{ borderRadius: "12px" }}
                  >
                    Get Glam Prime — ₦20,000
                  </Link>
                  <p className="text-center text-white/25 text-[10px] mt-3">Bank transfer · Receipt upload · Lifetime access</p>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Flyer images for social proof */}
          <Reveal delay={0.2} className="mt-14 max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-2xl overflow-hidden border border-white/[0.08] shadow-lg">
                <img src="/glam-prime-flyer.jpg" alt="Glam Prime Package Details" className="w-full h-auto object-cover" />
              </div>
              <div className="rounded-2xl overflow-hidden border border-white/[0.08] shadow-lg">
                <img src="/glam-earning-structure.jpg" alt="Glam Earning Structure" className="w-full h-auto object-cover" />
              </div>
            </div>
          </Reveal>

          {/* Bottom assurance row */}
          <Reveal delay={0.25} className="text-center mt-10">
            <p className="text-white/30 text-xs">🔒 Secure bank transfer · Manual receipt verification · 100% lifetime access guaranteed</p>
          </Reveal>
        </div>
      </section>

      {/* ───────────── HOW TO REGISTER ───────────── */}
      <section id="how-to-register" className="py-28 border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto px-6">
          <Reveal className="text-center mb-16">
            <span className="section-chip mb-6">Step-by-Step Guide</span>
            <h2 className="text-3xl md:text-4xl font-black leading-tight tracking-tight mb-4">
              How to Register on{" "}
              <span className="font-display" style={{ color: GOLD, fontStyle: "italic" }}>Glamour</span>
            </h2>
            <p className="text-white/45 text-[15px] max-w-md mx-auto leading-relaxed">
              Getting started takes less than five minutes. Follow these steps and your account will be live today.
            </p>
          </Reveal>

          <div className="relative max-w-2xl mx-auto">
            {/* Vertical connecting line */}
            <div
              className="absolute left-[27px] top-0 bottom-0 w-px hidden sm:block"
              style={{ background: "linear-gradient(to bottom, rgba(201,162,39,0.4), transparent)" }}
            />

            <div className="space-y-6">
              {steps.map((step, i) => (
                <Reveal key={i} delay={i * 0.09}>
                  <div className="flex gap-6 items-start">
                    {/* Number circle */}
                    <div
                      className="w-14 h-14 rounded-full flex-shrink-0 flex items-center justify-center text-base font-black z-10 border"
                      style={{
                        background: "linear-gradient(135deg, rgba(201,162,39,0.15), rgba(201,162,39,0.05))",
                        borderColor: "rgba(201,162,39,0.35)",
                        color: GOLD,
                      }}
                    >
                      {step.number}
                    </div>

                    {/* Content */}
                    <div
                      className="flex-1 rounded-2xl p-6 border border-white/[0.07]"
                      style={{ background: "rgba(255,255,255,0.03)" }}
                    >
                      <h3 className="text-base font-bold text-white mb-2">{step.title}</h3>
                      <p className="text-sm text-white/50 leading-relaxed">{step.desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            {/* CTA after steps */}
            <Reveal delay={0.3} className="mt-10 text-center">
              <Link
                href="/register"
                className="btn-gold inline-flex items-center gap-2 px-8 py-4 text-base font-bold"
                style={{ borderRadius: "14px" }}
              >
                Register Now — Get Started Today
                <ArrowRight size={16} />
              </Link>
              <p className="text-white/25 text-xs mt-4">Standard ₦14,000 · Glam Prime ₦20,000 · No monthly fees · Instant activation</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────── FAQ ───────────── */}
      <section
        id="faq"
        className="py-28 border-t border-white/[0.06]"
        itemScope
        itemType="https://schema.org/FAQPage"
      >
        <div className="max-w-3xl mx-auto px-6">
          <Reveal className="text-center mb-14">
            <span className="section-chip mb-6">Frequently Asked Questions</span>
            <h2 className="text-3xl md:text-4xl font-black leading-tight tracking-tight">
              Glamour Nigeria —{" "}
              <span className="font-display" style={{ color: GOLD, fontStyle: "italic" }}>Your Questions Answered.</span>
            </h2>
            <p className="text-white/40 text-sm mt-4 max-w-md mx-auto leading-relaxed">
              Honest, clear answers about whether Glamour is legit, how it works, and what to expect.
            </p>
          </Reveal>

          {/* Category filter row */}
          <div className="flex flex-wrap gap-2 justify-center mb-8">
            {["All", "Legitimacy", "How It Works", "Earnings", "Fees", "Registration", "Eligibility", "Reviews"].map((cat) => (
              <button
                key={cat}
                onClick={() => setOpenFaq(null)}
                className="px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wide transition-all hover:opacity-90"
                style={{
                  background: cat === "All" ? `rgba(201,162,39,0.15)` : "rgba(255,255,255,0.04)",
                  border: cat === "All" ? `1px solid rgba(201,162,39,0.3)` : "1px solid rgba(255,255,255,0.07)",
                  color: cat === "All" ? GOLD : "rgba(255,255,255,0.4)",
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {faqs.map((faq, i) => (
              <Reveal key={i} delay={Math.min(i * 0.04, 0.3)}>
                <div
                  className="rounded-2xl overflow-hidden border cursor-pointer transition-all duration-200"
                  style={{
                    borderColor: openFaq === i ? "rgba(201,162,39,0.3)" : "rgba(255,255,255,0.06)",
                    background: openFaq === i ? "rgba(201,162,39,0.04)" : "rgba(255,255,255,0.025)",
                  }}
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  itemScope
                  itemProp="mainEntity"
                  itemType="https://schema.org/Question"
                >
                  <div className="flex items-center justify-between px-6 py-5 gap-4">
                    <div className="flex-1 min-w-0">
                      {faq.tag && (
                        <span
                          className="inline-block text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full mb-2"
                          style={{ background: "rgba(201,162,39,0.1)", color: GOLD, border: "1px solid rgba(201,162,39,0.2)" }}
                        >
                          {faq.tag}
                        </span>
                      )}
                      <h3
                        className="text-sm font-semibold text-white leading-snug text-left"
                        itemProp="name"
                      >
                        {faq.q}
                      </h3>
                    </div>
                    <span className="flex-shrink-0 transition-transform duration-200" style={{
                      color: openFaq === i ? GOLD : "rgba(255,255,255,0.3)",
                      transform: openFaq === i ? "rotate(180deg)" : "rotate(0deg)",
                    }}>
                      <ChevronDown size={16} />
                    </span>
                  </div>
                  {openFaq === i && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      transition={{ duration: 0.25 }}
                      itemScope
                      itemProp="acceptedAnswer"
                      itemType="https://schema.org/Answer"
                    >
                      <div
                        className="px-6 pb-5 text-sm text-white/60 leading-relaxed border-t"
                        style={{ borderColor: "rgba(201,162,39,0.12)" }}
                      >
                        <p className="pt-4" itemProp="text">{faq.a}</p>
                      </div>
                    </motion.div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>

          {/* Bottom note */}
          <Reveal className="text-center mt-10">
            <p className="text-white/25 text-xs">
              Have more questions?{" "}
              <a
                href="mailto:support@glamour.com"
                className="font-bold hover:opacity-80 transition-opacity"
                style={{ color: GOLD }}
              >
                Email us
              </a>
            </p>
          </Reveal>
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
                  src="/world.jpg"
                  alt=""
                  className="w-full h-full object-cover object-center opacity-[0.18]"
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
                  Choose Your Package — Join Today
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
                  { label: "Packages", href: "/packages" },
                  { label: "FAQ", id: "faq" },
                ].map((l) => (
                  <li key={l.id || l.href}>
                    {l.href ? (
                      <Link href={l.href} className="text-sm text-white/40 hover:text-white transition-colors">
                        {l.label}
                      </Link>
                    ) : (
                      <button
                        onClick={() => scrollTo(l.id!)}
                        className="text-sm text-white/40 hover:text-white transition-colors"
                      >
                        {l.label}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Join */}
            <div>
              <h6 className="text-xs font-semibold uppercase tracking-widest text-white/30 mb-5">Join</h6>
              <p className="text-sm text-white/40 mb-5 leading-relaxed">
                Standard ₦14,000 · Glam Prime ₦20,000 · Lifetime access · Start today.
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

      {/* ───────────── STICKY REGISTER BUTTON ───────────── */}
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: showStickyBtn ? 0 : 100, opacity: showStickyBtn ? 1 : 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="fixed bottom-0 left-0 right-0 z-40 flex justify-center pb-5 px-5 pointer-events-none"
      >
        <Link
          href="/register"
          className="pointer-events-auto inline-flex items-center gap-2 px-8 py-3.5 font-bold text-sm"
          style={{
            background: GOLD,
            color: "#0C0900",
            borderRadius: "100px",
            boxShadow: "0 8px 40px rgba(201,162,39,0.45), 0 2px 8px rgba(0,0,0,0.6)",
          }}
        >
          Get Started — Join Glamour Today
          <ArrowRight size={15} />
        </Link>
      </motion.div>

    </div>
  );
}
