import { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Link } from "wouter";
import {
  Briefcase,
  Eye,
  Activity,
  Video,
  Languages,
  Globe,
  CheckCircle,
  Facebook,
  Twitter,
  Instagram,
  Menu,
  X,
  Mail,
  MapPin,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const GOLD = "#C9A227";

const navLinks = [
  { label: "Home", id: "hero-section" },
  { label: "About", id: "about-section" },
  { label: "Features", id: "features-section" },
  { label: "Packages", id: "packages-section" },
  { label: "FAQs", id: "faq-section" },
];

const features = [
  {
    icon: Briefcase,
    title: "GLAM WORKS",
    desc: "Glamour isn't just about showcasing your lifestyle to earn — it's also your gateway to real remote jobs. With GlamWorks, list your skills, get matched with European companies, and earn in Euros per hour. Whether it's flexible work or a 9–5 vibe, Glamour has you covered.",
  },
  {
    icon: Eye,
    title: "GLAM STATUS",
    desc: "Post your daily vibes, memes, and moments on Glam Status — just like WhatsApp. Connect with European users, get views, and earn for every view. The more views, the more you earn. Go viral, get paid.",
  },
  {
    icon: Activity,
    title: "GLAM FITNESS",
    desc: "Stay fit, stay gorgeous — and get paid for it. With Glamour, your daily walks, runs, and healthy lifestyle can earn you money. Track your fitness, stay in shape, and turn your routine into rewards.",
  },
  {
    icon: Video,
    title: "GLAM FACETIME",
    desc: "Get paired with European users and start earning. With GlamFaceTime, you can chat, call, give lifestyle advice, or even help out virtually — all while earning in Euros. Turn your free time into extra income.",
  },
  {
    icon: Languages,
    title: "GLAM LINGUA",
    desc: "Speak your local language and get paid for it. With Glamour, you can showcase or teach languages like Yoruba, Hausa, Igbo, and earn in Euros and Pounds. Use Lingua AI to make it easy — earn without limits.",
  },
  {
    icon: Globe,
    title: "GLOBAL ACCESS",
    desc: "Opportunity knows no boundaries. A global movement where anyone, anywhere can get started and monetize their digital skills using just their phone.",
  },
];

const faqs = [
  {
    q: "How do I earn on Glamour?",
    a: "You can earn by completing media tasks (streaming music/videos), posting on Glam Status, doing remote jobs via GlamWorks, getting paid for fitness tracking, and teaching languages through Glam Lingua.",
  },
  {
    q: "Is Glamour available worldwide?",
    a: "Yes! Glamour is a universal platform. Anyone from anywhere in the world can register and start accessing opportunities.",
  },
  {
    q: "How are withdrawals processed?",
    a: "Earnings are processed directly to your provided bank account or preferred withdrawal method securely and transparently.",
  },
  {
    q: "What does membership cost?",
    a: "We currently offer Premium Access for ₦14,000 — a one-time registration fee that gives you lifetime access to all platform features.",
  },
  {
    q: "Can I access the SkillUp program immediately?",
    a: "Yes, once you register and activate Premium access, you get immediate access to SkillUp mentorship, courses, and training materials.",
  },
];

const names = ["Chiamaka", "Tunde", "Emeka", "Fatima", "Samuel", "Uche", "Blessing", "Ibrahim", "Aisha", "Chidi"];
const cities = ["Lagos", "Abuja", "Port Harcourt", "Ibadan", "Enugu", "Owerri", "Kano", "Accra"];
const activities = ["Glam Works", "Glam Status", "Glam Fitness", "GlamFaceTime", "Glam Lingua"];

function randomEarner() {
  return {
    name: names[Math.floor(Math.random() * names.length)],
    city: cities[Math.floor(Math.random() * cities.length)],
    activity: activities[Math.floor(Math.random() * activities.length)],
    earnings: Math.floor(Math.random() * 200 + 150),
  };
}

function FadeInSection({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay }}
    >
      {children}
    </motion.div>
  );
}

export default function Home() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [earners, setEarners] = useState(() => Array.from({ length: 7 }, randomEarner));
  const [onlineCount, setOnlineCount] = useState(2134);
  const [popup, setPopup] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const earnerInterval = setInterval(() => {
      setEarners((prev) => {
        const updated = prev.map((e) => ({ ...e, earnings: e.earnings + Math.floor(Math.random() * 8) }));
        if (Math.random() < 0.3) updated[6] = randomEarner();
        return [...updated].sort((a, b) => b.earnings - a.earnings);
      });
    }, 3000);

    const popupInterval = setInterval(() => {
      const name = names[Math.floor(Math.random() * names.length)];
      const city = cities[Math.floor(Math.random() * cities.length)];
      const amount = Math.floor(Math.random() * 20 + 5);
      setPopup(`${name} from ${city} just earned €${amount}`);
      setTimeout(() => setPopup(null), 4000);
    }, 5000);

    const onlineInterval = setInterval(() => {
      setOnlineCount((c) => Math.min(3000, Math.max(1800, c + Math.floor(Math.random() * 20 - 10))));
    }, 4000);

    return () => {
      clearInterval(earnerInterval);
      clearInterval(popupInterval);
      clearInterval(onlineInterval);
    };
  }, []);

  const scrollTo = (id: string) => {
    setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background text-white font-sans overflow-x-hidden">
      {/* NAVBAR */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-black/30 backdrop-blur-md border-b border-white/10 py-3"
            : "bg-transparent py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 flex items-center justify-between">
          <span
            className="text-2xl font-bold cursor-pointer"
            style={{ color: GOLD }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            Glamour
          </span>

          <div className="hidden lg:flex items-center gap-7">
            {navLinks.map((l) => (
              <button
                key={l.id}
                onClick={() => scrollTo(l.id)}
                className="text-sm font-medium text-white/80 hover:text-yellow-400 transition-colors"
              >
                {l.label}
              </button>
            ))}
            <Link
              href="/register"
              className="px-6 py-2 rounded-full font-semibold text-sm transition-all hover:-translate-y-0.5"
              style={{ backgroundColor: GOLD, color: "#0D0A04", boxShadow: `0 0 14px rgba(201,162,39,0.4)` }}
            >
              Register
            </Link>
          </div>

          <div className="lg:hidden flex items-center gap-3">
            <Link
              href="/register"
              className="px-4 py-1.5 rounded-full font-semibold text-sm"
              style={{ backgroundColor: GOLD, color: "#0D0A04" }}
            >
              Register
            </Link>
            <button onClick={() => setMobileOpen(!mobileOpen)} className="text-white p-1">
              {mobileOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:hidden bg-black/90 backdrop-blur-xl border-t border-white/10 px-5 py-5 flex flex-col gap-4"
          >
            {navLinks.map((l) => (
              <button
                key={l.id}
                onClick={() => scrollTo(l.id)}
                className="text-left text-base font-medium text-white/80 hover:text-yellow-400"
              >
                {l.label}
              </button>
            ))}
          </motion.div>
        )}
      </nav>

      {/* HERO */}
      <section
        id="hero-section"
        className="relative min-h-screen flex items-end overflow-hidden border-b border-white/10"
        style={{ background: "linear-gradient(to bottom, #0D0A04, #0D0A04)" }}
      >
        <div className="absolute inset-0 z-0">
          <img
            src="https://glamourplatform.ng/images/Glamour.jpeg"
            alt="Glamour Hero"
            className="w-full h-full object-cover object-center opacity-50"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0D0A04] via-[#0D0A04]/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D0A04] via-transparent to-transparent" />
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 pb-20 pt-40 grid grid-cols-1 lg:grid-cols-2 gap-10 items-end">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9 }}
          >
            <p className="text-xs font-semibold tracking-widest uppercase mb-4 opacity-70">
              Official Glamour Affiliate Portal
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-light leading-snug mb-8 max-w-md">
              Glamour Platform – Earn Online in{" "}
              <span className="font-bold" style={{ color: GOLD }}>
                Euros
              </span>{" "}
              from Your Skills, Lifestyle &amp; Content
            </h1>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/register"
                className="px-8 py-3 rounded-full font-semibold text-base transition-all hover:-translate-y-1"
                style={{ backgroundColor: GOLD, color: "#0D0A04", boxShadow: `0 0 20px rgba(201,162,39,0.4)` }}
              >
                Signup Now
              </Link>
              <button
                onClick={() => scrollTo("about-section")}
                className="px-8 py-3 rounded-full font-semibold text-base border border-white/30 hover:border-yellow-400 bg-white/5 backdrop-blur-sm hover:-translate-y-1 transition-all text-white"
              >
                Learn More
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about-section" className="py-20 bg-[#0D0A04] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <FadeInSection>
              <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                <img
                  src="https://glamourwebsite.com.ng/assets/glamour-hero.jpg"
                  alt="About Glamour"
                  className="w-full h-auto object-cover hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&q=80";
                  }}
                />
              </div>
            </FadeInSection>
            <FadeInSection delay={0.15}>
              <h2
                className="text-3xl md:text-4xl font-bold uppercase tracking-wide mb-5 gold-glow"
                style={{ color: GOLD }}
              >
                Who are we?
              </h2>
              <div className="space-y-4 text-white/75 leading-relaxed text-base">
                <p>
                  We are Glamour, a digital movement redefining how Africans experience and earn from entertainment. Built on the belief that your time online should be valuable, Glamour connects people, creativity, and opportunity in one continuous flow.
                </p>
                <p>
                  Through partnerships with artists, record labels, movie studios, and content distributors, Glamour serves as a bridge between creators and the audience. Users are rewarded for completing specific engagement tasks, streaming media, and verifying content.
                </p>
                <p className="text-white font-medium">
                  Glamour transforms ordinary digital engagement into tangible skills and opportunities. Every time you collaborate, you're not just partnering — you're participating in a gig economy where creativity and productivity flow together.
                </p>
              </div>
            </FadeInSection>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features-section" className="py-20 bg-[#0D0A04] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5">
          <FadeInSection>
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-wide gold-glow" style={{ color: GOLD }}>
                The Glamour Ecosystem
              </h2>
              <p className="mt-3 text-white/50 max-w-lg mx-auto">
                Discover the powerful features designed to help you connect, engage, and grow.
              </p>
            </div>
          </FadeInSection>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <FadeInSection key={i} delay={i * 0.08}>
                <Link href="/register" className="block h-full group">
                  <div className="h-full bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-sm transition-all duration-300 hover:border-yellow-500/50 hover:-translate-y-2 hover:bg-white/8 cursor-pointer">
                    <div
                      className="w-16 h-16 rounded-full border flex items-center justify-center mb-5 transition-all duration-300 group-hover:bg-yellow-500/20"
                      style={{ borderColor: `${GOLD}80`, color: GOLD }}
                    >
                      <f.icon size={28} />
                    </div>
                    <h4 className="text-lg font-bold mb-3 text-white">{f.title}</h4>
                    <p className="text-white/60 text-sm leading-relaxed">{f.desc}</p>
                  </div>
                </Link>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* PACKAGES */}
      <section id="packages-section" className="py-20 bg-[#0D0A04] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5">
          <FadeInSection>
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-wide gold-glow" style={{ color: GOLD }}>
                Get Started
              </h2>
              <p className="mt-3 text-white/50">
                Select the membership plan that fits your goals and start earning today.
              </p>
            </div>
          </FadeInSection>

          <div className="max-w-md mx-auto">
            <FadeInSection delay={0.1}>
              <div
                className="relative rounded-3xl p-8 text-center border overflow-hidden"
                style={{
                  borderColor: GOLD,
                  boxShadow: `0 0 30px rgba(201,162,39,0.15)`,
                  background: "linear-gradient(145deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))",
                }}
              >
                <div
                  className="absolute top-5 right-[-30px] px-10 py-1 text-xs font-bold rotate-45"
                  style={{ backgroundColor: GOLD, color: "#0D0A04" }}
                >
                  RECOMMENDED
                </div>

                <h3 className="text-2xl font-bold uppercase mb-2 text-white">Premium Access</h3>
                <div className="flex items-baseline justify-center gap-1 my-5">
                  <span className="text-2xl font-medium" style={{ color: GOLD }}>₦</span>
                  <span className="text-6xl font-bold" style={{ color: GOLD }}>14,000</span>
                </div>
                <p className="text-white/50 text-sm mb-7">One-time payment for lifetime platform access</p>

                <ul className="text-left space-y-4 mb-8">
                  {[
                    "Full Access to Glamour Gigs Platform",
                    "Higher Rates for Media Tasks",
                    "Daily Snap & Engage Tasks",
                    "Access SkillUp Mentorship",
                    "Glamour FaceTime Social Rewards",
                    "24/7 Priority Support",
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm text-white/80">
                      <CheckCircle size={18} style={{ color: GOLD, flexShrink: 0 }} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/register"
                  className="block w-full py-4 rounded-full font-bold text-base transition-all hover:-translate-y-1"
                  style={{ backgroundColor: GOLD, color: "#0D0A04", boxShadow: `0 0 20px rgba(201,162,39,0.3)` }}
                >
                  Get Premium Access
                </Link>
              </div>
            </FadeInSection>
          </div>
        </div>
      </section>

      {/* LIVE EARNERS */}
      <section id="top-earners" className="py-20 bg-black border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5">
          <FadeInSection>
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-wide gold-glow" style={{ color: GOLD }}>
                Live Earnings
              </h2>
              <p className="mt-3 text-white/50">
                <span className="font-bold text-white">{onlineCount.toLocaleString()}</span> users currently earning on Glamour
              </p>
            </div>
          </FadeInSection>

          <div className="overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-white/5">
                  {["Rank", "User", "Location", "Activity", "Earnings"].map((h) => (
                    <th key={h} className="px-5 py-4 text-left font-semibold text-xs uppercase tracking-wider" style={{ color: GOLD }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {earners.map((e, i) => (
                  <tr key={i} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-5 py-4">
                      <span
                        className="px-3 py-1 rounded-full text-xs font-bold"
                        style={{ backgroundColor: GOLD, color: "#000" }}
                      >
                        #{i + 1}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-white/90">{e.name}</td>
                    <td className="px-5 py-4 text-white/60">{e.city}</td>
                    <td className="px-5 py-4 text-white/60">{e.activity}</td>
                    <td className="px-5 py-4 font-bold" style={{ color: "#00ffcc" }}>€{e.earnings}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQS */}
      <section id="faq-section" className="py-20 bg-[#001518] border-b border-white/10">
        <div className="max-w-3xl mx-auto px-5">
          <FadeInSection>
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-wide gold-glow" style={{ color: GOLD }}>
                Frequently Asked Questions
              </h2>
            </div>
          </FadeInSection>

          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <FadeInSection key={i} delay={i * 0.05}>
                <div
                  className="rounded-xl border border-white/10 overflow-hidden cursor-pointer"
                  style={{ background: "rgba(255,255,255,0.03)" }}
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <div className="flex items-center justify-between px-6 py-5">
                    <span className="font-medium text-white text-sm leading-snug pr-4">{faq.q}</span>
                    {openFaq === i ? (
                      <ChevronUp size={18} style={{ color: GOLD, flexShrink: 0 }} />
                    ) : (
                      <ChevronDown size={18} className="text-white/40 flex-shrink-0" />
                    )}
                  </div>
                  {openFaq === i && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="px-6 pb-5 text-white/60 text-sm leading-relaxed border-t border-white/10 pt-4"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-[#001518]">
        <div className="max-w-3xl mx-auto px-5">
          <FadeInSection>
            <div
              className="rounded-3xl p-12 text-center border border-white/20 relative overflow-hidden"
              style={{ background: "linear-gradient(135deg, #000000, #0D0A04)" }}
            >
              <h2 className="text-3xl font-bold mb-3 gold-glow" style={{ color: GOLD }}>
                Ready to Start?
              </h2>
              <p className="text-white/50 mb-8 text-base">
                Join thousands of others who are upgrading their skills and accessing new opportunities.
              </p>
              <Link
                href="/register"
                className="inline-block px-10 py-4 rounded-full font-bold text-base transition-all hover:-translate-y-1"
                style={{ backgroundColor: GOLD, color: "#0D0A04", boxShadow: `0 0 20px rgba(201,162,39,0.4)` }}
              >
                Get Started Now
              </Link>
            </div>
          </FadeInSection>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-black border-t border-white/10 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">
            <div>
              <span className="block text-2xl font-bold mb-4" style={{ color: GOLD }}>Glamour</span>
              <p className="text-white/50 text-sm leading-relaxed mb-5">
                Glamour is an innovative ecosystem connecting people, creating opportunities, and rewarding engagement through media, gigs, and skills.
              </p>
              <div className="flex gap-3">
                {[Facebook, Twitter, Instagram].map((Icon, i) => (
                  <a
                    key={i}
                    href="#"
                    className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-black transition-all hover:-translate-y-1"
                    style={{ ['--hover-bg' as string]: GOLD }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = GOLD; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255,255,255,0.1)"; }}
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h5 className="font-semibold text-white mb-5">Platform</h5>
              <ul className="space-y-3 text-sm text-white/50">
                {navLinks.map((l) => (
                  <li key={l.id}>
                    <button onClick={() => scrollTo(l.id)} className="hover:text-yellow-400 transition-colors">
                      {l.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h5 className="font-semibold text-white mb-5">Contact</h5>
              <ul className="space-y-3 text-sm text-white/50">
                <li className="flex items-center gap-2">
                  <Mail size={14} style={{ color: GOLD }} />
                  support@glamourofficial.com.ng
                </li>
                <li className="flex items-center gap-2">
                  <MapPin size={14} style={{ color: GOLD }} />
                  Lagos, Nigeria
                </li>
              </ul>
              <Link
                href="/register"
                className="inline-block mt-5 px-6 py-2.5 rounded-full font-semibold text-sm transition-all hover:-translate-y-0.5"
                style={{ backgroundColor: GOLD, color: "#0D0A04" }}
              >
                Signup
              </Link>
            </div>
          </div>

          <div className="border-t border-white/5 pt-6 text-center text-xs text-white/30">
            <p>&copy; {new Date().getFullYear()} Glamour. All rights reserved.</p>
            <p className="mt-2 max-w-2xl mx-auto">
              Glamour is a legitimate digital engagement platform. We do not promise guaranteed returns or profits. Participation is based on engaging with digital content and completing remote tasks.
            </p>
          </div>
        </div>
      </footer>

      {/* LIVE POPUP */}
      {popup && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-8 left-5 z-[9999] bg-black/90 text-white text-sm px-4 py-3 rounded-xl border border-white/10 max-w-xs"
          style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.5)" }}
        >
          {popup}
        </motion.div>
      )}
    </div>
  );
}
