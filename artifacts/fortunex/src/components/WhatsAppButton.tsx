import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";

const PHONE = "2348134513137";

interface UserData {
  fullName?: string;
  email?: string;
  country?: string;
  amount?: number;
  symbol?: string;
  currency?: string;
}

export default function WhatsAppButton() {
  const [href, setHref] = useState(`https://wa.me/${PHONE}`);

  useEffect(() => {
    const raw = sessionStorage.getItem("glamour_user");
    if (raw) {
      try {
        const u = JSON.parse(raw) as UserData;
        const name = u.fullName || "there";
        const email = u.email || "";
        const country = u.country || "Nigeria";
        const amount = u.amount ?? 14000;
        const symbol = u.symbol || "₦";
        const currency = u.currency || "NGN";
        const text = `Hi, I'm ${name} (${email}) from ${country} and I want to complete my Glamour registration payment of ${symbol}${amount.toLocaleString()} ${currency}.`;
        setHref(`https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`);
      } catch {
        setHref(`https://wa.me/${PHONE}`);
      }
    } else {
      setHref(`https://wa.me/${PHONE}`);
    }
  }, []);

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 9999,
        width: 56,
        height: 56,
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#25D366",
        boxShadow: "0 4px 16px rgba(37,211,102,0.4)",
        transition: "transform 0.2s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.08)")}
      onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle size={28} color="white" fill="white" />
    </a>
  );
}
