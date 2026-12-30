type Props = {
  variant?: "dark" | "light";
  compact?: boolean;
};

/**
 * Premium geometric monogram logo for ChickBazaar.
 * Clean dual-tone angular "CB" crest mark — sharp at all sizes, zero background patch.
 */
export function BrandLogo({ variant = "dark", compact = false }: Props) {
  const chickColor = variant === "light" ? "text-white" : "text-navy";
  const subColor = variant === "light" ? "text-white/60" : "text-slate-500";
  const badgeBg = variant === "light" ? "bg-orange" : "bg-navy";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg ${badgeBg} shadow-sm`}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          {/* Architectural angular C */}
          <path
            d="M11.2 5.2H7.4C5.5 5.2 4 6.7 4 8.6v6.8c0 1.9 1.5 3.4 3.4 3.4h3.8v-2.6H7.8c-.7 0-1.2-.5-1.2-1.2V9c0-.7.5-1.2 1.2-1.2h3.4V5.2Z"
            fill="#FFFFFF"
          />
          {/* Bold accent B / market arrow wedge */}
          <path
            d="M13 5.2h3.9c2 0 3.3 1.2 3.3 2.9 0 1.2-.6 2.1-1.6 2.5 1.2.4 2 1.4 2 2.8 0 1.9-1.5 3.4-3.6 3.4H13V5.2Zm2.5 2.3v2.3h1.3c.6 0 1-.4 1-1.1 0-.7-.4-1.2-1-1.2h-1.3Zm0 4.5v2.5h1.5c.7 0 1.1-.4 1.1-1.2 0-.8-.4-1.3-1.1-1.3h-1.5Z"
            fill={variant === "light" ? "#0A2342" : "#FF6B00"}
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className={`text-[19px] font-black tracking-[-0.03em] ${chickColor}`}>
          Chick<span className="text-orange">Bazaar</span>
        </span>
        {!compact && (
          <span className={`mt-0.5 text-[8.5px] font-bold uppercase tracking-[0.22em] ${subColor}`}>
            India&apos;s Poultry Market
          </span>
        )}
      </span>
    </span>
  );
}
