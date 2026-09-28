/**
 * Payment methods and trust marks.
 *
 * Every mark here is one ZEEPACK actually honours, confirmed by the owner on
 * 2026-09-28: Visa, Mastercard, American Express, Discover and PayPal are
 * accepted alongside cash on delivery, and the satisfaction guarantee is real.
 *
 * Deliberately NOT shown: a Stripe mark (there is no Stripe account) and a
 * Comodo/other certificate-authority seal (the site's certificate does not come
 * from one). A payment or security badge the business cannot honour is a
 * misrepresentation, which is the policy this account is suspended under — so a
 * mark goes in here only when it is true.
 *
 * The card names are set as text rather than brand artwork so nothing is
 * hotlinked and no trademark image is republished.
 */

const METHODS = [
  { label: "Visa", tone: "#1a1f71" },
  { label: "Mastercard", tone: "#eb001b" },
  { label: "American Express", tone: "#2e77bb" },
  { label: "Discover", tone: "#e9700a" },
  { label: "PayPal", tone: "#003087" },
  { label: "Cash on delivery", tone: "#3f7d4f" },
];

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-4 shrink-0">
      <path
        d="M12 3 5 6v5.5c0 4.2 2.9 8.1 7 9.5 4.1-1.4 7-5.3 7-9.5V6l-7-3Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-4 shrink-0">
      <path
        d="M20 12a8 8 0 1 1-2.6-5.9M20 4v4h-4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-4 shrink-0">
      <rect x="4.5" y="10" width="15" height="10" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 10V7.5a4 4 0 0 1 8 0V10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

const MARKS = [
  { icon: <ShieldIcon />, label: "100% satisfaction guarantee or your money back" },
  { icon: <RefreshIcon />, label: "Free returns within 15 days, label in the package" },
  { icon: <LockIcon />, label: "Encrypted connection on every page" },
];

type Props = {
  /** "dark" sits on the footer; "light" sits on a page section. */
  variant?: "dark" | "light";
  className?: string;
};

export function PaymentTrustStrip({ variant = "light", className = "" }: Props) {
  const dark = variant === "dark";
  return (
    <div className={className}>
      <p
        className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${
          dark ? "text-white/60" : "text-[var(--color-taupe)]"
        }`}
      >
        Payment methods
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {METHODS.map((m) => (
          <span
            key={m.label}
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] font-semibold ${
              dark
                ? "border-white/12 bg-white/[0.04] text-white/75"
                : "border-[rgba(17,17,17,0.1)] bg-white text-[var(--color-primary)]"
            }`}
          >
            <span className="size-2 rounded-full" style={{ backgroundColor: m.tone }} aria-hidden="true" />
            {m.label}
          </span>
        ))}
      </div>

      <p className={`mt-3 text-[12px] leading-5 ${dark ? "text-white/50" : "text-[var(--color-muted)]"}`}>
        Card and PayPal payments are arranged after your order is confirmed. This
        website never asks for or stores card details.
      </p>

      <div className="mt-5 grid gap-2.5">
        {MARKS.map((m) => (
          <div
            key={m.label}
            className={`flex items-start gap-2.5 text-[12px] leading-5 ${
              dark ? "text-white/60" : "text-[var(--color-muted)]"
            }`}
          >
            <span className={dark ? "text-[var(--color-gold)]" : "text-[var(--color-gold)]"}>{m.icon}</span>
            <span>{m.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
