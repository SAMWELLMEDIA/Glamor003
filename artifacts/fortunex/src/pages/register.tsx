import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import {
  ArrowLeft, User, Mail, Phone, Eye, EyeOff,
  CheckCircle, Loader2, ArrowRight, Lock, Globe, Search, X,
  Upload, Image, Clock, Copy, Check, Gift, MessageCircle,
  Tag, Sparkles, TrendingUp, Crown,
} from "lucide-react";

const GOLD = "#9333EA";

/* ─── African countries with currencies ─── */
interface Country {
  name: string;
  flag: string;
  currency: string;
  symbol: string;
  amount: number;
  primeAmount?: number;
  region: string;
  code: string;
}

const COUNTRIES: Country[] = [
  /* West Africa */
  { code: "NG", name: "Nigeria",       flag: "🇳🇬", currency: "NGN", symbol: "₦",    amount: 9000,  primeAmount: 14500, region: "West Africa" },
  { code: "GH", name: "Ghana",         flag: "🇬🇭", currency: "GHS", symbol: "GH₵",  amount: 250,   primeAmount: 400,   region: "West Africa" },
  { code: "SN", name: "Senegal",       flag: "🇸🇳", currency: "XOF", symbol: "CFA",  amount: 14000, region: "West Africa" },
  { code: "CI", name: "Ivory Coast",   flag: "🇨🇮", currency: "XOF", symbol: "CFA",  amount: 14000, region: "West Africa" },
  { code: "ML", name: "Mali",          flag: "🇲🇱", currency: "XOF", symbol: "CFA",  amount: 14000, region: "West Africa" },
  { code: "BF", name: "Burkina Faso",  flag: "🇧🇫", currency: "XOF", symbol: "CFA",  amount: 14000, region: "West Africa" },
  { code: "GN", name: "Guinea",        flag: "🇬🇳", currency: "GNF", symbol: "FG",   amount: 86150, region: "West Africa" },
  { code: "LR", name: "Liberia",       flag: "🇱🇷", currency: "LRD", symbol: "L$",   amount: 3985,  region: "West Africa" },
  { code: "SL", name: "Sierra Leone",  flag: "🇸🇱", currency: "SLE", symbol: "Le",   amount: 350,   region: "West Africa" },
  { code: "GM", name: "The Gambia",    flag: "🇬🇲", currency: "GMD", symbol: "D",    amount: 2208,  region: "West Africa" },
  { code: "TG", name: "Togo",          flag: "🇹🇬", currency: "XOF", symbol: "CFA",  amount: 14000, region: "West Africa" },
  { code: "BJ", name: "Benin",         flag: "🇧🇯", currency: "XOF", symbol: "CFA",  amount: 14000, region: "West Africa" },
  { code: "NE", name: "Niger",         flag: "🇳🇪", currency: "XOF", symbol: "CFA",  amount: 14000, region: "West Africa" },
  /* East Africa */
  { code: "KE", name: "Kenya",         flag: "🇰🇪", currency: "KES", symbol: "KSh",  amount: 2800,  region: "East Africa" },
  { code: "TZ", name: "Tanzania",      flag: "🇹🇿", currency: "TZS", symbol: "TSh",  amount: 58152, region: "East Africa" },
  { code: "UG", name: "Uganda",        flag: "🇺🇬", currency: "UGX", symbol: "USh",  amount: 70000, region: "East Africa" },
  { code: "RW", name: "Rwanda",        flag: "🇷🇼", currency: "RWF", symbol: "RWF",  amount: 35000, region: "East Africa" },
  { code: "SS", name: "South Sudan",   flag: "🇸🇸", currency: "SSP", symbol: "SSP",  amount: 85074, region: "East Africa" },
  { code: "ET", name: "Ethiopia",      flag: "🇪🇹", currency: "ETB", symbol: "Br",   amount: 603,   region: "East Africa" },
  { code: "SO", name: "Somalia",       flag: "🇸🇴", currency: "USD", symbol: "$",    amount: 10,    region: "East Africa" },
  { code: "DJ", name: "Djibouti",      flag: "🇩🇯", currency: "DJF", symbol: "Fdj",  amount: 1831,  region: "East Africa" },
  { code: "ER", name: "Eritrea",       flag: "🇪🇷", currency: "ERN", symbol: "Nfk",  amount: 151,   region: "East Africa" },
  /* North Africa */
  { code: "EG", name: "Egypt",         flag: "🇪🇬", currency: "EGP", symbol: "E£",   amount: 490,   region: "North Africa" },
  { code: "MA", name: "Morocco",       flag: "🇲🇦", currency: "MAD", symbol: "MAD",  amount: 100,   region: "North Africa" },
  { code: "TN", name: "Tunisia",       flag: "🇹🇳", currency: "TND", symbol: "TND",  amount: 32,    region: "North Africa" },
  { code: "DZ", name: "Algeria",       flag: "🇩🇿", currency: "DZD", symbol: "DZD",  amount: 1346,  region: "North Africa" },
  { code: "LY", name: "Libya",         flag: "🇱🇾", currency: "LYD", symbol: "LD",   amount: 50,    region: "North Africa" },
  { code: "SD", name: "Sudan",         flag: "🇸🇩", currency: "USD", symbol: "$",    amount: 10,    region: "North Africa" },
  /* Southern Africa */
  { code: "ZA", name: "South Africa",  flag: "🇿🇦", currency: "ZAR", symbol: "R",    amount: 380,   region: "Southern Africa" },
  { code: "ZM", name: "Zambia",        flag: "🇿🇲", currency: "ZMW", symbol: "ZK",   amount: 603,   region: "Southern Africa" },
  { code: "ZW", name: "Zimbabwe",      flag: "🇿🇼", currency: "USD", symbol: "$",    amount: 30,    region: "Southern Africa" },
  { code: "MZ", name: "Mozambique",    flag: "🇲🇿", currency: "MZN", symbol: "MT",   amount: 635,   region: "Southern Africa" },
  { code: "BW", name: "Botswana",      flag: "🇧🇼", currency: "BWP", symbol: "P",    amount: 300,   region: "Southern Africa" },
  { code: "NA", name: "Namibia",       flag: "🇳🇦", currency: "NAD", symbol: "N$",   amount: 400,   region: "Southern Africa" },
  { code: "MW", name: "Malawi",        flag: "🇲🇼", currency: "MWK", symbol: "MK",   amount: 85074, region: "Southern Africa" },
  { code: "SZ", name: "Eswatini",      flag: "🇸🇿", currency: "SZL", symbol: "L",    amount: 185,   region: "Southern Africa" },
  { code: "LS", name: "Lesotho",       flag: "🇱🇸", currency: "LSL", symbol: "L",    amount: 185,   region: "Southern Africa" },
  /* Central Africa */
  { code: "CM", name: "Cameroon",      flag: "🇨🇲", currency: "XAF", symbol: "CFA",  amount: 14000, region: "Central Africa" },
  { code: "CD", name: "DR Congo",      flag: "🇨🇩", currency: "USD", symbol: "$",    amount: 10,    region: "Central Africa" },
  { code: "CG", name: "Congo",         flag: "🇨🇬", currency: "XAF", symbol: "CFA",  amount: 14000, region: "Central Africa" },
  { code: "GA", name: "Gabon",         flag: "🇬🇦", currency: "XAF", symbol: "CFA",  amount: 14000, region: "Central Africa" },
  { code: "AO", name: "Angola",        flag: "🇦🇴", currency: "AOA", symbol: "Kz",   amount: 8400,  region: "Central Africa" },
  { code: "CF", name: "Central Afr. Rep.", flag: "🇨🇫", currency: "XAF", symbol: "CFA", amount: 14000, region: "Central Africa" },
  { code: "TD", name: "Chad",          flag: "🇹🇩", currency: "XAF", symbol: "CFA",  amount: 14000, region: "Central Africa" },
];

const REGIONS = ["West Africa", "East Africa", "North Africa", "Southern Africa", "Central Africa"];

const NIGERIA = COUNTRIES[0];

/* Welcome bonus: proportional to country base amount */
function welcomeBonus(c: Country, pkg?: string): number {
  const isPrime = pkg === "prime" && !!c.primeAmount;
  const fee = isPrime ? c.primeAmount! : c.amount;
  const nigeriaFee = isPrime ? (NIGERIA.primeAmount ?? NIGERIA.amount) : NIGERIA.amount;
  const ratio = fee / nigeriaFee;
  const baseBonus = isPrime ? 12000 : 8000;
  const raw = Math.round(ratio * baseBonus);
  if (raw < 100) return Math.round(raw / 5) * 5;
  if (raw < 1000) return Math.round(raw / 10) * 10;
  if (raw < 10000) return Math.round(raw / 50) * 50;
  return Math.round(raw / 100) * 100;
}

const isDualPackage = (code: string) => !!COUNTRIES.find(c => c.code === code)?.primeAmount;

/* All payments now use manual bank transfer + receipt upload */

/* ─── Country-specific payment / bank-transfer details ─── */
interface PaymentOption {
  bank: string;
  number: string;
  name: string;
  note?: string;
}
const PAYMENT_DETAILS: Record<string, PaymentOption[]> = {
  NG: [{ bank: "Sterling Bank",        number: "8810780504",      name: "Velora Fee FLW" }],
  GH: [{ bank: "MTN Mobile Money",     number: "0552888043",      name: "Emelia Asantewaa Obeng" }],
  CM: [{ bank: "MTN Mobile Money",     number: "682270007",       name: "Velora" }],
  ZA: [{ bank: "Standard Bank",        number: "10247413028",     name: "E K Dlamini" }],
  SL: [{ bank: "Orange Mobile Money",  number: "073840776",       name: "Ibrahim Kofian Sesay" }],
  UG: [
    { bank: "MTN Uganda",   number: "+256768636784", name: "Daphine Ainembabazi" },
    { bank: "Airtel Uganda", number: "+256745951501", name: "Daphine Ainembabazi" },
  ],
  ZM: [{ bank: "MTN Mobile Money",     number: "+260764496891",   name: "Bernard Chiyoba" }],
  BJ: [{ bank: "MTN Mobile Money",     number: "+229 0167959016", name: "Ama Ofosuhemaa" }],
  BW: [{ bank: "Airtel Uganda (MTN)",  number: "+256708771078",   name: "ARINDA WINFRED",
         note: "⚠️ IMPORTANT: You are sending to a Uganda number (+256). Make sure you enter the correct Uganda country code when dialing. Also write your SENDER NAME in the REASON / NARRATION / REFERENCE field. After paying, send your MOMO NAME or SENDER NAME plus an uncropped screenshot of the payment alert from your Messages app." }],
  CI: [
    { bank: "Orange Money", number: "+225 0749578794", name: "Nanan Nadège" },
    { bank: "Moov Money",   number: "+225 0102858162", name: "Mimi Asimeng" },
    { bank: "Wave Money",   number: "+225 0102858162", name: "David Asimeng" },
  ],
  GM: [{ bank: "Wave Mobile Money",    number: "+2206690327",     name: "Sabina Mendy" }],
  KE: [{ bank: "MPESA",               number: "+254702552808",   name: "Rose Cherono" }],
  LR: [{ bank: "MTN Mobile Money",     number: "+231555378341",   name: "Arthur Tidoe" }],
  MW: [{ bank: "Airtel Malawi",        number: "+265984593445",   name: "Evelyn Truwa" }],
  NA: [
    { bank: "FNB",           number: "64279314387", name: "Josef Phillipus" },
    { bank: "Bank Windhoek", number: "8028060862",  name: "Josef Phillipus" },
  ],
  RW: [{ bank: "MTN Mobile Money",     number: "+250799330824",   name: "Ahorukomeye Benoit" }],
  SS: [{ bank: "MTN Mobile Money",     number: "0921568238",      name: "Chol Kiir" }],
  TZ: [{ bank: "MPESA",               number: "+255769725289",   name: "Gama Menard Shiuga" }],
  TG: [
    { bank: "Moov Money", number: "+22898589961", name: "Tchanile Mouhamed" },
    { bank: "TMoney",     number: "+22892390400", name: "Farouk" },
  ],
  ZW: [{ bank: "EcoCash",             number: "0786250770",      name: "Noleen Jiri" }],
};

const benefits = [
  "8 active income streams",
  "AI Video creation training",
  "Earn in dollars, withdraw locally",
  "Every day is a withdrawal day",
  "Lifetime access — no renewals",
];

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  agreedToTerms: boolean;
}

/* ─── Payment option row (needs its own state for copy) ─── */
function PaymentOptionRow({ opt, idx, total }: { opt: PaymentOption; idx: number; total: number }) {
  const [copied, setCopied] = useState(false);
  const doCopy = () => {
    navigator.clipboard.writeText(opt.number).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <div className="p-5">
      {total > 1 && (
        <span className="inline-block text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full mb-3"
          style={{ background: "rgba(147,51,234,0.12)", color: "#9333EA" }}>
          Option {idx + 1} — {opt.bank}
        </span>
      )}
      {total === 1 && (
        <p className="text-[10px] font-bold text-white/30 mb-2">{opt.bank}</p>
      )}
      <div className="flex items-center justify-between gap-3 mb-2">
        <span className="text-2xl font-black text-white tracking-wide">{opt.number}</span>
        <button onClick={doCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex-shrink-0"
          style={{
            background: copied ? "rgba(34,197,94,0.15)" : "rgba(147,51,234,0.12)",
            color: copied ? "#4ade80" : "#9333EA",
            border: `1px solid ${copied ? "rgba(34,197,94,0.3)" : "rgba(147,51,234,0.25)"}`,
          }}>
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <p className="text-sm text-white/60">
        Account name: <strong className="text-white">{opt.name}</strong>
      </p>
      {opt.note && (
        <p className="mt-2 text-[11px] text-yellow-300/80 leading-relaxed">{opt.note}</p>
      )}
    </div>
  );
}

/* ─── Country Picker Modal ─── */
function CountryModal({
  onSelect,
  onClose,
}: {
  onSelect: (c: Country) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const filtered = query.trim()
    ? COUNTRIES.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()))
    : COUNTRIES;

  const byRegion = REGIONS.map((region) => ({
    region,
    countries: filtered.filter((c) => c.region === region),
  })).filter((g) => g.countries.length > 0);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-md rounded-3xl overflow-hidden flex flex-col"
          style={{
            background: "#131009",
            border: "1px solid rgba(255,255,255,0.09)",
            maxHeight: "80vh",
            boxShadow: "0 40px 80px rgba(0,0,0,0.7)",
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 pt-6 pb-4 flex-shrink-0">
            <div>
              <h3 className="font-bold text-white text-base">Select Your Country</h3>
              <p className="text-xs text-white/35 mt-0.5">Fee shown in your local currency</p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/[0.06] flex items-center justify-center text-white/40 hover:text-white transition-colors"
            >
              <X size={15} />
            </button>
          </div>

          {/* Search */}
          <div className="px-6 pb-4 flex-shrink-0">
            <div className="relative">
              <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search country…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-white/25 outline-none focus:border-yellow-500/40"
              />
            </div>
          </div>

          {/* List */}
          <div className="overflow-y-auto flex-1 px-3 pb-6">
            {byRegion.map(({ region, countries }) => (
              <div key={region} className="mb-4">
                <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-white/20 mb-2">{region}</p>
                <div className="space-y-0.5">
                  {countries.map((c) => (
                    <button
                      key={c.code}
                      onClick={() => { onSelect(c); onClose(); }}
                      className="w-full flex items-center justify-between px-3 py-3 rounded-xl hover:bg-white/[0.06] transition-colors text-left"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl leading-none">{c.flag}</span>
                        <span className="text-sm text-white font-medium">{c.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold" style={{ color: GOLD }}>
                          {`${c.symbol}${c.amount.toLocaleString()} ${c.currency}`}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ─── Live signups counter ─── */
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
      const raw = sessionStorage.getItem("vl_signups_" + todayKey);
      if (raw) return parseInt(raw, 10);
    } catch {}
    return calcBase();
  });

  useEffect(() => {
    const id = setInterval(() => {
      setCount((prev) => {
        const cap = Math.min(calcBase() + 6, DAY_END);
        const next = prev < cap ? prev + (Math.random() < 0.35 ? 2 : 1) : prev;
        try { sessionStorage.setItem("vl_signups_" + todayKey, String(next)); } catch {}
        return next;
      });
    }, 10_000 + Math.random() * 15_000);
    return () => clearInterval(id);
  }, [todayKey]);

  return count;
}

/* ─── Main Register Page ─── */
export default function Register() {
  const liveSignups = useLiveSignups();
  const [country, setCountry] = useState<Country>(NIGERIA);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState<FormData>({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    agreedToTerms: false,
  });
  const [showPw, setShowPw] = useState(false);
  const [showCpw, setShowCpw] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData | "submit", string>>>({});
  const [step, setStep] = useState<"form" | "payment" | "receipt" | "success">("form");
  const [loading, setLoading] = useState(false);
  const [receiptDataUrl, setReceiptDataUrl] = useState<string | null>(null);
  const [receiptNote, setReceiptNote] = useState("");
  const [senderName, setSenderName] = useState("");
  const [receiptError, setReceiptError] = useState("");
  const [existingUser, setExistingUser] = useState<{ fullName: string; email: string; phone: string; country: string; countryCode: string; currency: string; amount: number } | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<"standard" | "prime">("standard");

  /* ── Read package & resume params from URL ── */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pkg = params.get("package");
    if (pkg === "prime") setSelectedPackage("prime");
    if (params.get("resume") !== "1") return;

    const emailParam = params.get("email");

    function applyUser(u: { fullName?: string; email?: string; phone?: string; country?: string; currency?: string; amount?: number; package?: string }) {
      setForm((prev) => ({
        ...prev,
        fullName: u.fullName || "",
        email:    u.email    || "",
        phone:    u.phone    || "",
      }));
      if (u.country) {
        const match = COUNTRIES.find((c) => c.name.toLowerCase() === u.country!.toLowerCase());
        if (match) setCountry(match);
      }
      // Restore package selection from stored data for dual-package countries
      if (match && isDualPackage(match.code)) {
        if (u.package === "Glam Prime" || u.package === "Velora Gold" || u.amount === match.primeAmount) {
          setSelectedPackage("prime");
        } else {
          setSelectedPackage("standard");
        }
      }
      setStep("payment");
    }

    /* — Path 1: email in URL → fetch user data from backend (works from email links) — */
    if (emailParam) {
      fetch(`/api/users/by-email?email=${encodeURIComponent(emailParam)}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.email) {
            /* if already paid or receipt submitted, redirect appropriately */
            if (data.paymentStatus === "Paid") {
              sessionStorage.setItem("velora_user", JSON.stringify(data));
              window.location.href = "/dashboard";
              return;
            }
            if (data.verificationStatus === "receipt_submitted") {
              sessionStorage.setItem("velora_user", JSON.stringify(data));
              window.location.href = "/payment-pending";
              return;
            }
            applyUser(data);
          }
        })
        .catch(() => { /* silently fall through to form step */ });
      return;
    }

    /* — Path 2: no email param → fall back to sessionStorage (works from coming-soon page) — */
    const raw = sessionStorage.getItem("velora_user");
    if (!raw) return;
    try {
      applyUser(JSON.parse(raw));
    } catch {
      /* ignore parse errors — stay on form step */
    }
  }, []);

  /* Effective amount: dual-package countries use primeAmount; others use country.amount */
  const effectiveAmount = isDualPackage(country.code)
    ? (selectedPackage === "prime" ? (country.primeAmount ?? country.amount) : country.amount)
    : country.amount;

  const set = (k: keyof FormData, v: string | boolean) =>
    setForm((p) => ({ ...p, [k]: v }));

  const validate = () => {
    const e: typeof errors = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required";
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email address";
    if (!form.phone || form.phone.replace(/\D/g, "").length < 7) e.phone = "Enter a valid phone number";
    if (form.password.length < 6) e.password = "Password must be at least 6 characters";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
    if (!form.agreedToTerms) e.submit = "Please agree to the terms to continue";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          country: country.name,
          countryCode: country.code,
          currency: country.currency,
          amount: effectiveAmount,
          package: isDualPackage(country.code) ? (selectedPackage === "prime" ? "Velora Gold" : "Velora Platinum") : "Velora Platinum",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors({ submit: data.error || "Registration failed. Please try again." });
        setLoading(false);
        return;
      }
      // If email already exists but payment is pending, show continue option
      if (data.existing && data.pending && data.user) {
        setExistingUser(data.user);
        setLoading(false);
        return;
      }
      setLoading(false);
      setStep("payment");
    } catch {
      setErrors({ submit: "Network error. Please check your connection and try again." });
      setLoading(false);
    }
  };

  /* Korapay removed — all payments via bank transfer + receipt upload */

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setReceiptError("File too large. Please upload an image under 8 MB.");
      return;
    }
    setReceiptError("");
    const reader = new FileReader();
    reader.onload = () => setReceiptDataUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleReceiptSubmit = async () => {
    if (!receiptDataUrl) { setReceiptError("Please upload your payment receipt first."); return; }
    if (!senderName.trim() || senderName.trim().length < 3) { setReceiptError("Please enter the sender name (the name on the bank transfer)."); return; }
    setLoading(true);
    setReceiptError("");
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/users/submit-receipt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, receiptUrl: receiptDataUrl, receiptNote, senderName: senderName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) { setReceiptError(data.error || "Submission failed. Please try again."); setLoading(false); return; }
      setStep("success");
    } catch {
      setReceiptError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls = (k: keyof typeof errors) =>
    `w-full bg-white/[0.04] border rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 outline-none transition-all
     focus:bg-white/[0.07] ${errors[k] ? "border-red-500/50 focus:border-red-500/70" : "border-white/[0.08] focus:border-yellow-500/50"}`;

  const feeLabel = `${country.symbol}${effectiveAmount.toLocaleString()} ${country.currency}`;

  return (
    <>
      {showModal && (
        <CountryModal
          onSelect={(c) => setCountry(c)}
          onClose={() => setShowModal(false)}
        />
      )}

      <div className="min-h-screen bg-[#08000F] text-white font-sans flex flex-col overflow-x-hidden">

        {/* Header */}
        <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#08000F]/95 backdrop-blur-xl">
          <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 text-white/45 hover:text-white transition-colors text-sm">
              <ArrowLeft size={15} />
              <span>Back</span>
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0">
                <img src="/velora-logo.jpeg" alt="Velora" className="w-full h-full object-cover" />
              </div>
              <span className="font-semibold text-sm text-white">Velora</span>
            </div>
            <div className="w-16" />
          </div>
        </header>

        {/* Progress bar */}
        {step !== "success" && (
          <div className="border-b border-white/[0.05] bg-white/[0.015]">
            <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center gap-0">
              {["Your Details", "Payment", "Receipt"].map((label, i) => {
                const stepOrder = ["form", "payment", "receipt"];
                const currentIdx = stepOrder.indexOf(step);
                const done = currentIdx > i;
                const active = currentIdx === i;
                return (
                  <div key={i} className="flex items-center gap-0 flex-1 last:flex-none">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                        style={{
                          background: done || active ? GOLD : "rgba(255,255,255,0.07)",
                          color: done || active ? "#08000F" : "rgba(255,255,255,0.3)",
                        }}
                      >
                        {done ? <CheckCircle size={12} /> : i + 1}
                      </div>
                      <span
                        className="text-xs font-medium hidden sm:block"
                        style={{ color: active ? "#fff" : done ? GOLD : "rgba(255,255,255,0.3)" }}
                      >
                        {label}
                      </span>
                    </div>
                    {i < 2 && (
                      <div
                        className="flex-1 h-px mx-4"
                        style={{ background: done ? GOLD : "rgba(255,255,255,0.07)" }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 flex items-start justify-center px-5 py-10">
          <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-5 gap-10 items-start">

            {/* ── Left sidebar ── */}
            {step !== "success" && (
              <div className="hidden lg:flex lg:col-span-2 flex-col gap-5">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.55 }}
                >
                  {/* Image */}
                  <div
                    className="relative rounded-2xl overflow-hidden border border-white/[0.07] mb-5"
                    style={{ boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}
                  >
                    <img
                      src="/main.jpg"
                      alt="Velora"
                      className="w-full object-cover opacity-85"
                      style={{ mixBlendMode: "luminosity" }}
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(to top, #08000F 10%, rgba(8,0,15,0.4) 55%, transparent 100%)",
                      }}
                    />
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <p className="text-xl font-black text-white leading-snug">
                        Start Earning <span style={{ color: GOLD }}>Today.</span>
                      </p>
                    </div>
                  </div>

                  {/* Country fee card */}
                  <div
                    className="rounded-2xl p-5 border"
                    style={{
                      borderColor: "rgba(147,51,234,0.2)",
                      background: "linear-gradient(135deg, rgba(147,51,234,0.06), rgba(255,255,255,0.02))",
                    }}
                  >
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-4">
                      Registration Fee
                    </p>

                    {/* Package badge */}
                    <div
                      className="flex items-center gap-1.5 mb-3 px-2.5 py-1.5 rounded-lg w-fit"
                      style={{ background: "rgba(147,51,234,0.12)", border: "1px solid rgba(147,51,234,0.3)" }}
                    >
                      {isDualPackage(country.code) && selectedPackage === "prime"
                        ? <Crown size={12} style={{ color: GOLD }} />
                        : <span className="text-xs">✦</span>}
                      <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
                        {isDualPackage(country.code)
                          ? selectedPackage === "prime" ? "Velora Gold Plan" : "Velora Platinum Plan"
                          : "One-Time Registration Fee"}
                      </span>
                    </div>

                    {/* Current country */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl leading-none">{country.flag}</span>
                        <div>
                          <p className="font-bold text-white text-sm">{country.name}</p>
                          <p className="text-xs text-white/35">{country.region}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-black" style={{ color: GOLD }}>
                          {`${country.symbol}${effectiveAmount.toLocaleString()}`}
                        </p>
                        <p className="text-[10px] text-white/30">{country.currency} · One-time</p>
                      </div>
                    </div>

                    {/* Change country button */}
                    <button
                      onClick={() => setShowModal(true)}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all hover:-translate-y-0.5"
                      style={{
                        background: "rgba(147,51,234,0.12)",
                        border: "1px solid rgba(147,51,234,0.25)",
                        color: GOLD,
                      }}
                    >
                      <Globe size={13} />
                      Change Country
                    </button>
                  </div>

                  {/* Benefits */}
                  <div
                    className="rounded-2xl p-5 border border-white/[0.06] mt-5"
                    style={{ background: "rgba(255,255,255,0.025)" }}
                  >
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-4">What's Included</p>
                    <ul className="space-y-3.5">
                      {benefits.map((b, i) => (
                        <li key={i} className="flex items-center gap-2.5 text-sm text-white/60">
                          <span
                            className="w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center"
                            style={{ background: "rgba(147,51,234,0.12)" }}
                          >
                            <CheckCircle size={11} style={{ color: GOLD }} />
                          </span>
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              </div>
            )}

            {/* ── Right panel ── */}
            <div className={step === "success" ? "lg:col-span-5" : "lg:col-span-3"}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.45 }}
                >

                  {/* ── Mobile: Country switcher ── */}
                  {step !== "success" && (
                    <div className="lg:hidden mb-6">
                      <div
                        className="rounded-2xl p-4 border flex items-center justify-between"
                        style={{
                          borderColor: "rgba(147,51,234,0.2)",
                          background: "rgba(147,51,234,0.04)",
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{country.flag}</span>
                          <div>
                            <p className="font-semibold text-white text-sm">{country.name}</p>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <p className="text-xs font-bold" style={{ color: GOLD }}>
                                {`${country.symbol}${effectiveAmount.toLocaleString()} ${country.currency}`}
                              </p>
                              {isDualPackage(country.code) && (
                                <span className="text-[9px] font-bold px-1 py-0.5 rounded" style={{ background: "rgba(147,51,234,0.15)", color: GOLD }}>
                                  {selectedPackage === "prime" ? <span className="flex items-center gap-1">Velora Gold <Crown size={9} style={{ color: GOLD }} /></span> : "Velora Platinum"}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => setShowModal(true)}
                          className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider py-2 px-3 rounded-lg"
                          style={{
                            background: "rgba(147,51,234,0.15)",
                            border: "1px solid rgba(147,51,234,0.3)",
                            color: GOLD,
                          }}
                        >
                          <Globe size={12} />
                          Change
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ── STEP 1: FORM ── */}
                  {step === "form" && (
                    <>
                      <div className="mb-6">
                        <h1 className="text-2xl font-black text-white mb-1.5">Create your account</h1>
                        <p className="text-sm text-white/40">
                          Fill in your details to get started on Velora.
                        </p>
                        <p className="text-sm text-white/40 mt-2">
                          Already have an account?{" "}
                          <a
                            href="/login"
                            className="font-bold hover:opacity-80 transition-opacity"
                            style={{ color: "#9333EA" }}
                          >
                            Sign in here
                          </a>
                        </p>
                        {/* Welcome bonus badge */}
                        <div
                          className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full"
                          style={{
                            background: "rgba(34,197,94,0.08)",
                            border: "1px solid rgba(34,197,94,0.2)",
                          }}
                        >
                          <Gift size={13} style={{ color: "#86efac" }} />
                          <span className="text-[11px] font-bold text-green-300">
                            Welcome Bonus: {country.symbol}{welcomeBonus(country, selectedPackage).toLocaleString()} {country.currency}
                          </span>
                        </div>
                      </div>

                      <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Full Name */}
                        <div>
                          <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-1.5 block">Full Name</label>
                          <div className="relative">
                            <User size={13} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                            <input
                              type="text"
                              placeholder="e.g. Chiamaka Obi"
                              value={form.fullName}
                              onChange={(e) => set("fullName", e.target.value)}
                              className={`${inputCls("fullName")} pl-10`}
                              autoComplete="name"
                            />
                          </div>
                          {errors.fullName && <p className="text-red-400 text-xs mt-1">{errors.fullName}</p>}
                        </div>

                        {/* Email */}
                        <div>
                          <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-1.5 block">Email Address</label>
                          <div className="relative">
                            <Mail size={13} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                            <input
                              type="email"
                              placeholder="you@example.com"
                              value={form.email}
                              onChange={(e) => set("email", e.target.value)}
                              className={`${inputCls("email")} pl-10`}
                              autoComplete="email"
                            />
                          </div>
                          {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                        </div>

                        {/* Phone */}
                        <div>
                          <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-1.5 block">Phone Number</label>
                          <div className="relative">
                            <Phone size={13} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                            <input
                              type="tel"
                              placeholder={country.code === "NG" ? "08012345678" : "Your phone number"}
                              value={form.phone}
                              onChange={(e) => set("phone", e.target.value)}
                              className={`${inputCls("phone")} pl-10`}
                              autoComplete="tel"
                            />
                          </div>
                          {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
                        </div>

                        {/* Password */}
                        <div>
                          <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-1.5 block">Password</label>
                          <div className="relative">
                            <Lock size={13} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                            <input
                              type={showPw ? "text" : "password"}
                              placeholder="Minimum 6 characters"
                              value={form.password}
                              onChange={(e) => set("password", e.target.value)}
                              className={`${inputCls("password")} pl-10 pr-11`}
                              autoComplete="new-password"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPw(!showPw)}
                              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 transition-colors"
                            >
                              {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                          </div>
                          {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
                        </div>

                        {/* Confirm Password */}
                        <div>
                          <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-1.5 block">Confirm Password</label>
                          <div className="relative">
                            <Lock size={13} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                            <input
                              type={showCpw ? "text" : "password"}
                              placeholder="Re-enter your password"
                              value={form.confirmPassword}
                              onChange={(e) => set("confirmPassword", e.target.value)}
                              className={`${inputCls("confirmPassword")} pl-10 pr-11`}
                              autoComplete="new-password"
                            />
                            <button
                              type="button"
                              onClick={() => setShowCpw(!showCpw)}
                              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 transition-colors"
                            >
                              {showCpw ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                          </div>
                          {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword}</p>}
                        </div>

                        {/* Terms */}
                        {/* Package selector — Nigeria users, BEFORE form submit so DB gets correct amount */}
                        {isDualPackage(country.code) && (
                          <div className="rounded-2xl p-4 border" style={{ borderColor: "rgba(147,51,234,0.25)", background: "rgba(147,51,234,0.04)" }}>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-3">Choose Your Package</p>
                            <div className="grid grid-cols-2 gap-3">
                              <button
                                type="button"
                                onClick={() => setSelectedPackage("standard")}
                                className="rounded-xl p-3 border text-left transition-all"
                                style={{
                                  borderColor: selectedPackage === "standard" ? GOLD : "rgba(255,255,255,0.08)",
                                  background: selectedPackage === "standard" ? "rgba(147,51,234,0.15)" : "rgba(255,255,255,0.02)",
                                  boxShadow: selectedPackage === "standard" ? `0 0 14px rgba(147,51,234,0.2)` : "none",
                                }}
                              >
                                <p className="text-xs font-bold text-white mb-0.5">Velora Platinum</p>
                                <p className="text-lg font-black" style={{ color: GOLD }}>{country.symbol}{country.amount.toLocaleString()}</p>
                                <p className="text-[10px] text-white/40">All 8 streams</p>
                              </button>
                              <button
                                type="button"
                                onClick={() => setSelectedPackage("prime")}
                                className="rounded-xl p-3 border text-left transition-all relative overflow-hidden"
                                style={{
                                  borderColor: selectedPackage === "prime" ? GOLD : "rgba(147,51,234,0.2)",
                                  background: selectedPackage === "prime" ? "rgba(147,51,234,0.18)" : "rgba(147,51,234,0.05)",
                                  boxShadow: selectedPackage === "prime" ? `0 0 18px rgba(147,51,234,0.25)` : "none",
                                }}
                              >
                                {selectedPackage === "prime" && (
                                  <div className="absolute top-2 right-2 w-4 h-4 rounded-full flex items-center justify-center" style={{ background: GOLD }}>
                                    <CheckCircle size={10} style={{ color: "#08000F" }} />
                                  </div>
                                )}
                                <p className="text-xs font-bold text-white mb-0.5 flex items-center gap-1">Velora Gold <Crown size={11} style={{ color: GOLD }} /></p>
                                <p className="text-lg font-black" style={{ color: GOLD }}>{country.symbol}{(country.primeAmount ?? country.amount).toLocaleString()}</p>
                                <p className="text-[10px] text-white/40">Higher cashback + priority</p>
                              </button>
                            </div>
                          </div>
                        )}

                        <label className="flex items-start gap-3 cursor-pointer">
                          <div
                            className="relative mt-0.5 flex-shrink-0 w-4 h-4 rounded border flex items-center justify-center transition-all"
                            style={{
                              borderColor: form.agreedToTerms ? GOLD : "rgba(255,255,255,0.15)",
                              background: form.agreedToTerms ? GOLD : "transparent",
                            }}
                            onClick={() => set("agreedToTerms", !form.agreedToTerms)}
                          >
                            {form.agreedToTerms && <CheckCircle size={10} style={{ color: "#08000F" }} />}
                          </div>
                          <span className="text-xs text-white/40 leading-relaxed">
                            I understand that {feeLabel} is a one-time fee for lifetime access to Velora and I agree to the Terms of Service.
                          </span>
                        </label>
                        {errors.submit && <p className="text-red-400 text-xs">{errors.submit}</p>}

                        {/* Existing pending user — offer to continue */}
                        {existingUser && (
                          <div className="rounded-xl border p-4 mb-2" style={{ background: "rgba(96,165,250,0.06)", borderColor: "rgba(96,165,250,0.2)" }}>
                            <div className="flex items-start gap-3 mb-3">
                              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "rgba(96,165,250,0.15)" }}>
                                <Clock size={14} className="text-blue-400" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-white">Registration already started</p>
                                <p className="text-xs text-white/40 mt-0.5">
                                  {existingUser.fullName} · {existingUser.email}
                                </p>
                                <p className="text-xs text-white/30 mt-0.5">
                                  Status: <span className="text-yellow-400">Pending Payment</span> · Amount: {existingUser.currency} {existingUser.amount.toLocaleString()}
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                setForm((p) => ({ ...p, fullName: existingUser.fullName, email: existingUser.email, phone: existingUser.phone }));
                                const match = COUNTRIES.find((c) => c.name.toLowerCase() === existingUser.country.toLowerCase());
                                if (match) setCountry(match);
                                // Restore package selection from stored account data
                                if (isDualPackage(match?.code ?? "")) {
                                  setSelectedPackage(existingUser.amount === match?.primeAmount ? "prime" : "standard");
                                }
                                setExistingUser(null);
                                setErrors({});
                                setStep("payment");
                              }}
                              className="w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all"
                              style={{ background: "#22c55e", color: "#fff" }}
                            >
                              <ArrowRight size={14} /> Continue to Payment
                            </button>
                            <button
                              onClick={() => { setExistingUser(null); setErrors({}); }}
                              className="w-full mt-2 py-2 rounded-xl text-xs font-semibold text-white/30 hover:text-white/50 transition-colors"
                            >
                              Start fresh registration instead
                            </button>
                          </div>
                        )}

                        {!existingUser && (
                          <button
                            type="submit"
                            disabled={loading}
                            className="btn-gold w-full py-3.5 text-[14px] font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{ borderRadius: "12px" }}
                          >
                            {loading
                              ? <Loader2 size={17} className="animate-spin" />
                              : <>Continue to Payment <ArrowRight size={14} /></>}
                          </button>
                        )}
                      </form>
                    </>
                  )}

                  {/* ── STEP 2: PAYMENT ── */}
                  {step === "payment" && (
                    <>
                      {/* Package confirmation display — Nigeria users (read-only; selection was made in Step 1) */}
                      {isDualPackage(country.code) && (
                        <div className="rounded-2xl px-5 py-3 mb-6 flex items-center justify-between border"
                          style={{ borderColor: "rgba(147,51,234,0.3)", background: "rgba(147,51,234,0.05)" }}>
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-0.5">Your Package</p>
                            <p className="text-sm font-bold text-white">
                              {selectedPackage === "prime" ? "Velora Gold ⭐" : "Velora Platinum"}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-black" style={{ color: GOLD }}>
                              {country.symbol}{effectiveAmount.toLocaleString()}
                            </p>
                            <p className="text-[10px] text-white/30">{country.currency} · One-time</p>
                          </div>
                        </div>
                      )}

                      {/* Welcome bonus banner */}
                      <div
                        className="rounded-2xl p-4 mb-6 flex items-center gap-3"
                        style={{
                          background: "linear-gradient(135deg, rgba(147,51,234,0.1), rgba(147,51,234,0.04))",
                          border: "1px solid rgba(147,51,234,0.3)",
                        }}
                      >
                        <div className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center"
                          style={{ background: "rgba(147,51,234,0.15)", border: "1px solid rgba(147,51,234,0.35)" }}>
                          <Sparkles size={16} style={{ color: GOLD }} />
                        </div>
                        <div>
                          <p className="text-xs font-black uppercase tracking-wider" style={{ color: GOLD }}>
                            {isDualPackage(country.code)
                              ? selectedPackage === "prime" ? "Velora Gold — Best Value Plan" : "Velora Platinum Selected"
                              : "One-Time Payment · Lifetime Access"}
                          </p>
                          <p className="text-xs text-white/50 mt-0.5">
                            {isDualPackage(country.code)
                              ? selectedPackage === "prime"
                                ? "₦12,000 cashback, priority withdrawals, higher earning rates + all 8 streams"
                                : "₦8,000 cashback + all 8 income streams unlocked for life"
                              : `Transfer ${country.symbol}${country.amount.toLocaleString()} ${country.currency} to the account below`}
                          </p>
                          <p className="text-[10px] text-white/30 mt-1">
                            Welcome Bonus: {country.symbol}{welcomeBonus(country, selectedPackage).toLocaleString()} {country.currency} credited on activation · No monthly fees ever
                          </p>
                        </div>
                      </div>

                      <div className="mb-8">
                        <h1 className="text-2xl font-black text-white mb-1.5">Complete your payment</h1>
                        <p className="text-sm text-white/40">You're one step away from full platform access.</p>
                      </div>

                      {/* Account summary */}
                      <div
                        className="rounded-2xl p-5 mb-5 border border-white/[0.07]"
                        style={{ background: "rgba(255,255,255,0.03)" }}
                      >
                        <p className="text-[10px] font-bold uppercase tracking-widest text-white/25 mb-3">Registering As</p>
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-black flex-shrink-0"
                            style={{ background: "rgba(147,51,234,0.12)", color: GOLD }}
                          >
                            {form.fullName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-white text-sm">{form.fullName}</p>
                            <p className="text-xs text-white/40">{form.email}</p>
                          </div>
                          <div className="ml-auto flex items-center gap-2">
                            <span className="text-xl">{country.flag}</span>
                            <span className="text-xs text-white/40">{country.name}</span>
                          </div>
                        </div>
                      </div>

                      {/* Social proof bar */}
                      <div className="flex items-center gap-2 mb-4 px-1">
                        <span className="relative flex h-2.5 w-2.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-90" style={{ animationDuration: "1.2s" }}></span>
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-400"></span>
                        </span>
                        <p className="text-xs text-white/50">
                          <span className="text-white font-semibold">{liveSignups.toLocaleString()}</span> people registered today
                        </p>
                      </div>

                      {/* Amount block */}
                      <div
                        className="rounded-2xl p-6 mb-5 border relative overflow-hidden"
                        style={{
                          borderColor: "rgba(147,51,234,0.35)",
                          background: "linear-gradient(135deg, rgba(147,51,234,0.09), rgba(255,255,255,0.02))",
                        }}
                      >
                        {/* Package badge */}
                        <div className="flex items-center justify-center gap-2 mb-4">
                          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                            style={{ background: "rgba(147,51,234,0.15)", border: "1px solid rgba(147,51,234,0.45)" }}>
                            <Tag size={11} style={{ color: GOLD }} />
                            <span className="text-[11px] font-black uppercase tracking-wider" style={{ color: GOLD }}>
                              {isDualPackage(country.code)
                                ? selectedPackage === "prime" ? "Velora Gold ⭐" : "Velora Platinum"
                                : "Registration Fee"}
                            </span>
                          </div>
                          <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full"
                            style={{ background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.25)" }}>
                            <Clock size={10} className="text-amber-400 animate-pulse" />
                            <span className="text-[10px] font-bold text-amber-400">One-time only</span>
                          </div>
                        </div>

                        <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2 text-center">Amount to Transfer</p>

                        {/* Clean price display */}
                        <div className="flex flex-col items-center mb-1">
                          <div className="flex items-end gap-1">
                            <span className="text-2xl font-bold mb-1.5" style={{ color: GOLD }}>{country.symbol}</span>
                            <span className="text-7xl font-black text-white leading-none tracking-tight">{effectiveAmount.toLocaleString()}</span>
                          </div>
                        </div>

                        <p className="text-xs text-white/25 text-center mb-4">{country.currency} · One-time payment · Lifetime access</p>

                        {/* Welcome bonus */}
                        <div className="flex justify-center mb-2.5">
                          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl w-full max-w-sm justify-center"
                            style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)" }}>
                            <Gift size={13} style={{ color: "#86efac" }} />
                            <span className="text-[11px] font-bold text-green-300">
                              Welcome Bonus: {country.symbol}{welcomeBonus(country, selectedPackage).toLocaleString()} {country.currency} after activation
                            </span>
                          </div>
                        </div>

                        {/* Fee increase urgency */}
                        <div className="flex justify-center mb-4">
                          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl w-full max-w-sm justify-center"
                            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)" }}>
                            <TrendingUp size={13} className="text-red-400 flex-shrink-0" />
                            <span className="text-[11px] font-bold uppercase tracking-wide text-red-300">
                              Glam fee increases to {country.symbol}{(country.primeAmount ? Math.round(country.primeAmount * 1.05) : Math.round(country.amount * 1.5)).toLocaleString()} {country.currency} soon
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => setStep("form")}
                          className="flex items-center gap-1.5 text-xs font-semibold transition-colors hover:opacity-80 mx-auto"
                          style={{ color: "rgba(255,255,255,0.25)" }}
                        >
                          ← Wrong country? Go back to edit details
                        </button>
                      </div>

                      {/* ── Bank Transfer Details (country-specific) ── */}
                      {(() => {
                        const options = PAYMENT_DETAILS[country.code] || PAYMENT_DETAILS["NG"];
                        if (!options) return (
                          <div className="rounded-2xl p-5 mb-5 border border-white/[0.07] text-center"
                            style={{ background: "rgba(255,255,255,0.02)" }}>
                            <p className="text-xs text-white/40 mb-2">No direct transfer details yet for {country.name}.</p>
                            <p className="text-xs text-white/40">Contact support via the chat bubble →</p>
                          </div>
                        );
                        return (
                          <div className="rounded-2xl mb-5 border overflow-hidden"
                            style={{ borderColor: "rgba(147,51,234,0.2)", background: "rgba(147,51,234,0.03)" }}>
                            {/* Header */}
                            <div className="px-5 py-3 border-b flex items-center justify-between"
                              style={{ borderColor: "rgba(147,51,234,0.15)", background: "rgba(147,51,234,0.07)" }}>
                              <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
                                Bank Transfer Details
                              </span>
                              <span className="text-[10px] text-white/35">{country.flag} {country.name}</span>
                            </div>
                            {/* Options */}
                            <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
                              {options.map((opt, idx) => (
                                <PaymentOptionRow key={idx} opt={opt} idx={idx} total={options.length} />
                              ))}
                            </div>
                            {/* Footer instruction */}
                            <div className="px-5 py-3 border-t text-center"
                              style={{ borderColor: "rgba(147,51,234,0.15)", background: "rgba(147,51,234,0.04)" }}>
                              <p className="text-[11px] text-white/40 leading-relaxed">
                                Transfer exactly <strong style={{ color: GOLD }}>{feeLabel}</strong> to the account above, then tap <strong className="text-white/60">"Upload Payment Receipt"</strong> and send your screenshot.
                              </p>
                            </div>
                          </div>
                        );
                      })()}

                      {/* Benefits grid */}
                      <div className="grid grid-cols-2 gap-3 mb-5">
                        {benefits.map((b, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-white/50">
                            <CheckCircle size={11} style={{ color: GOLD, flexShrink: 0 }} />
                            {b}
                          </div>
                        ))}
                      </div>


                      {/* All users — unified receipt upload CTA */}
                      <button
                        onClick={() => setStep("receipt")}
                        className="btn-gold w-full py-4 text-[15px] font-bold flex items-center justify-center gap-2 mb-3"
                        style={{ borderRadius: "12px" }}
                      >
                        <Upload size={16} />
                        I've Paid — Upload My Receipt
                      </button>
                      <p className="text-center text-[11px] text-white/30 mb-3 leading-relaxed">
                        Transfer <strong style={{ color: GOLD }}>{feeLabel}</strong> to the account above, upload your payment screenshot, and your account will be activated within 24 hours.
                      </p>


                      {/* WhatsApp help button */}
                      <a
                        href={`https://wa.me/2348134513137?text=${encodeURIComponent(
                          `Hi, I'm ${form.fullName} (${form.email}) from ${country.name} and I want to complete my Velora registration payment of ${country.symbol}${effectiveAmount.toLocaleString()} ${country.currency}${isDualPackage(country.code) ? ` (${selectedPackage === "prime" ? "Velora Gold" : "Velora Platinum"} plan)` : ""}.`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-3 text-sm font-bold flex items-center justify-center gap-2 mb-3 transition-transform hover:scale-[1.02]"
                        style={{
                          borderRadius: "12px",
                          background: "#25D366",
                          color: "#fff",
                          boxShadow: "0 4px 14px rgba(37,211,102,0.35)",
                        }}
                      >
                        <MessageCircle size={16} />
                        Message Us on WhatsApp
                      </a>

                      <button
                        onClick={() => setStep("form")}
                        className="w-full text-center text-xs text-white/25 hover:text-white/55 transition-colors"
                      >
                        ← Edit your details
                      </button>
                    </>
                  )}

                  {/* ── STEP 3: RECEIPT UPLOAD ── */}
                  {step === "receipt" && (
                    <>
                      <div className="mb-8">
                        <h1 className="text-2xl font-black text-white mb-1.5">Upload your receipt</h1>
                        <p className="text-sm text-white/40">Take a clear photo or screenshot of your bank transfer confirmation.</p>
                      </div>

                      {/* Receipt upload dropzone */}
                      <label
                        className="block rounded-2xl border-2 border-dashed cursor-pointer transition-all mb-5"
                        style={{
                          borderColor: receiptDataUrl ? GOLD : "rgba(255,255,255,0.12)",
                          background: receiptDataUrl ? "rgba(147,51,234,0.04)" : "rgba(255,255,255,0.02)",
                        }}
                      >
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          className="sr-only"
                          onChange={handleFileChange}
                        />
                        {receiptDataUrl ? (
                          <div className="p-4">
                            {receiptDataUrl.startsWith("data:image") ? (
                              <img
                                src={receiptDataUrl}
                                alt="Receipt preview"
                                className="w-full max-h-52 object-contain rounded-xl"
                              />
                            ) : (
                              <div className="flex flex-col items-center py-8 text-center">
                                <Image size={36} style={{ color: GOLD }} className="mb-3" />
                                <p className="text-sm font-semibold text-white">File uploaded</p>
                                <p className="text-xs text-white/35 mt-1">PDF document</p>
                              </div>
                            )}
                            <p className="text-center text-xs mt-3" style={{ color: GOLD }}>
                              Tap to change receipt
                            </p>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center py-12 px-6 text-center">
                            <div
                              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                              style={{ background: "rgba(147,51,234,0.08)" }}
                            >
                              <Upload size={24} style={{ color: GOLD }} />
                            </div>
                            <p className="font-semibold text-white text-sm mb-1">Tap to upload receipt</p>
                            <p className="text-xs text-white/30">JPG, PNG, or PDF · Max 8 MB</p>
                          </div>
                        )}
                      </label>

                      {/* Sender name — required */}
                      <div className="mb-5">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-1.5 block">
                          Sender Name (Required)
                        </label>
                        <input
                          type="text"
                          placeholder="Enter the name on the bank transfer receipt"
                          value={senderName}
                          onChange={(e) => setSenderName(e.target.value)}
                          className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-yellow-500/40 transition-all"
                        />
                        <p className="text-[10px] text-white/25 mt-1.5">This is the name that appears on the bank transfer receipt — it helps the admin verify your payment.</p>
                      </div>

                      {/* Optional note */}
                      <div className="mb-5">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-1.5 block">
                          Note to Admin (optional)
                        </label>
                        <textarea
                          rows={2}
                          placeholder="e.g. I transferred ₦14,000 on 11 Apr, 2026 at 3pm"
                          value={receiptNote}
                          onChange={(e) => setReceiptNote(e.target.value)}
                          className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-yellow-500/40 transition-all resize-none"
                        />
                      </div>

                      {receiptError && (
                        <p className="text-red-400 text-xs mb-4 flex items-center gap-1.5">
                          <span className="w-1 h-1 rounded-full bg-red-400 flex-shrink-0" />
                          {receiptError}
                        </p>
                      )}

                      <button
                        onClick={handleReceiptSubmit}
                        disabled={loading || !receiptDataUrl}
                        className="btn-gold w-full py-4 text-[14px] font-bold flex items-center justify-center gap-2 mb-3 disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{ borderRadius: "12px" }}
                      >
                        {loading ? <Loader2 size={17} className="animate-spin" /> : <>Submit Receipt <ArrowRight size={14} /></>}
                      </button>

                      <button
                        onClick={() => setStep("payment")}
                        className="w-full text-center text-xs text-white/25 hover:text-white/55 transition-colors"
                      >
                        ← Back to payment details
                      </button>
                    </>
                  )}

                  {/* ── STEP 4: SUCCESS / PENDING ── */}
                  {step === "success" && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col items-center text-center py-8 max-w-lg mx-auto"
                    >
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 160, delay: 0.15 }}
                        className="w-20 h-20 rounded-full flex items-center justify-center mb-7"
                        style={{
                          background: "rgba(147,51,234,0.08)",
                          border: `2px solid ${GOLD}`,
                          boxShadow: `0 0 40px rgba(147,51,234,0.18)`,
                        }}
                      >
                        <Clock size={38} style={{ color: GOLD }} />
                      </motion.div>

                      <h2 className="text-3xl font-black text-white mb-3">Receipt Submitted!</h2>
                      <p className="text-white/50 text-sm leading-relaxed mb-2 max-w-xs">
                        Your payment receipt is now under review. We'll verify and activate your account within <strong className="text-white/70">24 hours.</strong>
                      </p>
                      <p className="text-white/30 text-xs mb-10">
                        Confirmation will be sent to{" "}
                        <span className="text-white/60 font-medium">{form.email}</span>
                      </p>

                      <div
                        className="w-full rounded-2xl p-6 border border-white/[0.07] mb-8 text-left"
                        style={{ background: "rgba(255,255,255,0.025)" }}
                      >
                        <p className="text-[10px] font-bold uppercase tracking-widest text-white/25 mb-4">What happens next</p>
                        <ul className="space-y-4">
                          {[
                            "Our team reviews your receipt (within 24 hours)",
                            "You receive your User Key via email once approved",
                            "Download the Velora app and log in with your key",
                            "All 8 income streams unlock instantly on approval",
                          ].map((s, i) => (
                            <li key={i} className="flex items-center gap-3 text-sm text-white/55">
                              <span
                                className="w-5 h-5 rounded-full flex-shrink-0 text-[10px] font-bold flex items-center justify-center"
                                style={{ background: "rgba(147,51,234,0.15)", color: GOLD }}
                              >
                                {i + 1}
                              </span>
                              {s}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <Link
                        href="/"
                        className="btn-gold inline-flex items-center gap-2 px-8 py-3.5 text-sm"
                        style={{ borderRadius: "12px" }}
                      >
                        Back to Home <ArrowRight size={14} />
                      </Link>
                    </motion.div>
                  )}

                </motion.div>
              </AnimatePresence>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
