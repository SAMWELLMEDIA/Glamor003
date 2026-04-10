import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Rocket,
  Gem,
  Users,
  Globe,
  Cpu,
  Crown,
  Facebook,
  Instagram,
  Twitter,
  MessageCircle,
  Menu,
  X,
  ChevronDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";

export default function Home() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const navLinks = [
    { label: "Home", id: "home" },
    { label: "About", id: "about" },
    { label: "Features", id: "features" },
    { label: "Packages", id: "packages" },
    { label: "FAQs", id: "faqs" },
  ];

  return (
    <div className="min-h-[100dvh] bg-background text-white font-sans flex flex-col selection:bg-primary selection:text-primary-foreground">
      {/* Navigation */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-background/80 backdrop-blur-md border-b border-white/10 py-4 shadow-lg"
            : "bg-transparent py-6"
        }`}
      >
        <div className="container mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center">
            <span className="font-serif text-3xl font-bold text-primary tracking-tight cursor-pointer" onClick={() => window.scrollTo(0,0)}>
              FortuneX
            </span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className="text-sm font-medium hover:text-primary transition-colors focus:outline-none"
              >
                {link.label}
              </button>
            ))}
            <Button
              asChild
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold rounded-full px-6 transition-all shadow-[0_0_15px_rgba(242,234,153,0.3)] hover:shadow-[0_0_25px_rgba(242,234,153,0.5)]"
            >
              <a href="https://fortunex.com.ng/register.html" target="_blank" rel="noopener noreferrer">
                Join Us
              </a>
            </Button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden absolute top-full left-0 right-0 bg-background/95 backdrop-blur-xl border-b border-white/10 p-6 flex flex-col gap-6"
          >
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className="text-lg font-medium text-left text-white/90 hover:text-primary"
              >
                {link.label}
              </button>
            ))}
            <Button
              asChild
              className="bg-primary text-primary-foreground w-full mt-4"
              size="lg"
            >
              <a href="https://fortunex.com.ng/register.html" target="_blank" rel="noopener noreferrer">
                Join Us
              </a>
            </Button>
          </motion.div>
        )}
      </nav>

      <main className="flex-1">
        {/* Hero Section */}
        <section id="home" className="relative min-h-[100dvh] flex items-center pt-20 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent z-10" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
            <img
              src="/hero-bg.png"
              alt="Cityscape"
              className="w-full h-full object-cover object-center opacity-40"
            />
          </div>

          <div className="container relative z-20 mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="max-w-2xl"
            >
              <div className="inline-block px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold tracking-wider mb-6">
                THE PREMIER NIGERIAN PROFESSIONAL NETWORK
              </div>
              <h1 className="text-5xl md:text-7xl font-bold font-serif leading-tight mb-6">
                The Future is Yours to <span className="text-primary italic">Command.</span>
              </h1>
              <p className="text-lg md:text-xl text-white/80 leading-relaxed mb-10 max-w-xl">
                We are building the ultimate bridge between your potential, creativity, and professional growth. Empowering you to transform your skills into success and imagination into influence.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  asChild
                  size="lg"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold h-14 px-8 text-lg rounded-full shadow-[0_0_20px_rgba(242,234,153,0.2)] hover:shadow-[0_0_30px_rgba(242,234,153,0.4)] transition-all"
                >
                  <a href="https://fortunex.com.ng/register.html" target="_blank" rel="noopener noreferrer">
                    Get Started
                  </a>
                </Button>
                <Button
                  onClick={() => scrollToSection("about")}
                  variant="outline"
                  size="lg"
                  className="border-primary text-primary hover:bg-primary hover:text-primary-foreground font-semibold h-14 px-8 text-lg rounded-full transition-all bg-transparent"
                >
                  Learn More
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="hidden lg:block relative h-[600px]"
            >
              {/* Decorative elements behind hero figure */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/20 rounded-full blur-[100px] -z-10" />
              <img
                src="/hero-figure.png"
                alt="Ambitious Professional"
                className="w-full h-full object-contain drop-shadow-2xl"
              />
            </motion.div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="py-24 md:py-32 relative bg-card/30">
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6 }}
                className="relative"
              >
                <div className="absolute -inset-4 bg-primary/10 rounded-[2rem] transform -rotate-3 z-0" />
                <div className="relative z-10 rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl">
                  <img
                    src="/about-visual.png"
                    alt="FortuneX Team Meeting"
                    className="w-full h-auto aspect-square md:aspect-[4/3] object-cover"
                  />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6 }}
              >
                <h2 className="text-4xl md:text-5xl font-bold font-serif mb-6">
                  WHAT IS <span className="text-primary">FORTUNEX?</span>
                </h2>
                <div className="w-20 h-1.5 bg-primary mb-8 rounded-full" />
                <div className="space-y-6 text-lg text-white/80">
                  <p>
                    FortuneX is more than a platform; it is a bold movement designed for ambitious professionals and creators. We stand as the bridge between passion, creativity, and definitive professional development.
                  </p>
                  <p>
                    In an era where digital skills dictate the pace of progress, FortuneX provides the ecosystem needed to elevate your capabilities. We curate resources, facilitate powerful networking, and empower you to master next-generation skills that set you apart.
                  </p>
                  <p className="font-medium text-white">
                    Our mandate is simple: Equip you with the mastery and connections required to transform your ambitions into a commanding reality.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 md:py-32 relative">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              className="text-center max-w-3xl mx-auto mb-20"
            >
              <h2 className="text-4xl md:text-5xl font-bold font-serif mb-6">
                Engineered for <span className="text-primary italic">Excellence</span>
              </h2>
              <p className="text-lg text-white/70">
                Every feature within the FortuneX ecosystem is meticulously crafted to accelerate your professional journey and build your digital legacy.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  icon: Rocket,
                  title: "Digital Entrepreneurship",
                  desc: "Master the art of next-generation skills and build your own digital ventures with our comprehensive guides."
                },
                {
                  icon: Gem,
                  title: "Digital Resources",
                  desc: "Access exclusive templates, educational materials, and creative tools to build a diverse professional portfolio."
                },
                {
                  icon: Users,
                  title: "Community Engagement",
                  desc: "Engage with a vibrant community. Participate in discussions, network with peers, and grow your connections."
                },
                {
                  icon: Globe,
                  title: "Global Brand Connection",
                  desc: "Connect with a network of global brands and partners, unlocking exclusive opportunities for collaboration."
                },
                {
                  icon: Cpu,
                  title: "Next-Gen Platforms",
                  desc: "Leverage our cutting-edge tools and platforms designed to accelerate your journey to digital skill mastery."
                },
                {
                  icon: Crown,
                  title: "Build Your Legacy",
                  desc: "At FortuneX, we don't just build systems; we build careers. Every feature is designed for your professional growth."
                }
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                >
                  <Card className="bg-card border-white/5 hover:border-primary/50 transition-colors h-full group overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-5 transition-opacity duration-500 transform translate-x-4 -translate-y-4 group-hover:translate-x-0 group-hover:translate-y-0">
                      <feature.icon size={120} className="text-primary" />
                    </div>
                    <CardContent className="p-8 relative z-10 flex flex-col h-full">
                      <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 text-primary group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                        <feature.icon size={28} />
                      </div>
                      <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
                      <p className="text-white/70 leading-relaxed flex-1">{feature.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Packages Section */}
        <section id="packages" className="py-24 md:py-32 relative bg-card/50">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              className="text-center max-w-3xl mx-auto mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-bold font-serif mb-6">
                Your Access <span className="text-primary">Pass</span>
              </h2>
              <p className="text-lg text-white/70">
                A single, decisive investment into your professional future. No hidden fees, no recurring subscriptions.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="max-w-md mx-auto"
            >
              <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-primary via-primary/20 to-transparent">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-primary/30 blur-2xl rounded-full" />
                <Card className="bg-background border-none rounded-[calc(1.5rem-1px)] relative z-10 overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-1 bg-primary" />
                  <CardContent className="p-10 text-center">
                    <div className="uppercase tracking-widest text-sm font-bold text-primary mb-4">Starter Pack</div>
                    <div className="flex items-baseline justify-center gap-1 mb-8">
                      <span className="text-3xl font-medium text-white/70">₦</span>
                      <span className="text-6xl font-bold font-serif">14,000</span>
                    </div>
                    <div className="text-sm text-white/50 mb-10 pb-10 border-b border-white/10 uppercase tracking-wider">One-time fee</div>
                    
                    <ul className="space-y-5 text-left mb-10">
                      {[
                        "Access to Community Forums",
                        "Entry into FortuneX Partner Network",
                        "Access to All Digital Skill Courses",
                        "Exclusive Industry Reports",
                        "Access to Career Mentorship"
                      ].map((item, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <div className="mt-1 rounded-full bg-primary/20 p-1 flex-shrink-0">
                            <svg className="w-3 h-3 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <span className="text-white/80">{item}</span>
                        </li>
                      ))}
                    </ul>

                    <Button
                      asChild
                      className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-14 text-lg font-bold shadow-[0_0_15px_rgba(242,234,153,0.3)]"
                    >
                      <a href="https://fortunex.com.ng/register.html" target="_blank" rel="noopener noreferrer">
                        Join The Movement
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          </div>
        </section>

        {/* FAQs Section */}
        <section id="faqs" className="py-24 md:py-32 relative">
          <div className="container mx-auto px-6 max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-bold font-serif mb-6">
                Common <span className="text-primary">Questions</span>
              </h2>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Accordion type="single" collapsible className="w-full space-y-4">
                {[
                  {
                    q: "How does the FortuneX platform work?",
                    a: "FortuneX is a professional development ecosystem. You join to access educational content, connect with peers, and utilize digital tools. Our system encourages active participation in learning and networking activities to help you grow your digital presence."
                  },
                  {
                    q: "What kind of skills can I master on FortuneX?",
                    a: "We offer curated programs focused on high-demand, next-generation skills in areas like digital entrepreneurship, asset management, creative marketing, and Web3 technologies. Our mission is to equip you with the practical knowledge for the evolving digital world."
                  },
                  {
                    q: "Do I need any experience to join FortuneX?",
                    a: "Absolutely not! FortuneX is a movement for everyone, from bold beginners to seasoned creative professionals. We provide the tools, education, and community support necessary to help you succeed and build your digital ventures, regardless of your prior experience."
                  },
                  {
                    q: "Is FortuneX available globally?",
                    a: "Yes, FortuneX is a globally connected ecosystem. Our platform is designed to be accessible to bold minds and creative professionals from all over the world, empowering a diverse community to command their future together."
                  }
                ].map((faq, i) => (
                  <AccordionItem key={i} value={`item-${i}`} className="border-white/10 bg-card/30 px-6 rounded-xl overflow-hidden data-[state=open]:bg-card/60 transition-colors">
                    <AccordionTrigger className="text-left text-lg font-medium py-6 hover:no-underline hover:text-primary transition-colors [&>svg]:text-primary">
                      {faq.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-white/70 text-base leading-relaxed pb-6">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#2a0000] border-t border-white/5 pt-20 pb-10">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            <div className="lg:col-span-2">
              <span className="font-serif text-4xl font-bold text-primary tracking-tight block mb-4">
                FortuneX
              </span>
              <p className="text-white/60 text-lg mb-8 max-w-md">
                The Future is Yours to Command.
              </p>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/70 hover:bg-primary hover:text-primary-foreground transition-all">
                  <Facebook size={18} />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/70 hover:bg-primary hover:text-primary-foreground transition-all">
                  <Instagram size={18} />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/70 hover:bg-primary hover:text-primary-foreground transition-all">
                  <Twitter size={18} />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/70 hover:bg-primary hover:text-primary-foreground transition-all">
                  <MessageCircle size={18} />
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-6 text-white">Quick Links</h4>
              <ul className="space-y-4">
                {navLinks.map((link) => (
                  <li key={link.id}>
                    <button onClick={() => scrollToSection(link.id)} className="text-white/60 hover:text-primary transition-colors">
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-6 text-white">Contact Us</h4>
              <ul className="space-y-4">
                <li>
                  <a href="mailto:info@fortunex.com.ng" className="text-white/60 hover:text-primary transition-colors">
                    info@fortunex.com.ng
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-white/50">
            <p>&copy; {new Date().getFullYear()} FortuneX. All rights reserved.</p>
            <p className="max-w-2xl text-center md:text-right text-xs leading-relaxed">
              FortuneX is a legitimate professional development platform. We do not promise guaranteed returns or profits. Participation is based on accessing educational content and community resources.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
