type Props = {
  variant?: "dark" | "light";
  compact?: boolean;
};

/**
 * Crisp transparent vector logo for ChickBazaar.
 * - variant="dark": dark navy text for light backgrounds (header)
 * - variant="light": white text for dark navy backgrounds (footer, CRM & Admin sidebars)
 */
export function BrandLogo({ variant = "dark", compact = false }: Props) {
  const chickColor = variant === "light" ? "text-white" : "text-navy";
  const subColor = variant === "light" ? "text-white/60" : "text-slate-500";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-orange shadow-sm">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12.5 4.5c1.1 0 2 .9 2 2 0 .5-.2 1-.5 1.3 2.5.7 4.5 3 4.5 5.9 0 3.2-2.6 5.8-5.8 5.8H9.2c-2.6 0-4.7-2.1-4.7-4.7 0-1.6.8-3 2-3.9L5.2 9.2c-.3-.4 0-1 .5-1l2.8.1c.4-2.2 2-3.8 4-3.8Z"
            fill="#FFFFFF"
          />
          <circle cx="15.2" cy="11.5" r="1.1" fill="#0A2342" />
          <path d="M18.6 12.2l2.2.9-2.2.9v-1.8Z" fill="#FFFFFF" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className={`text-xl font-extrabold tracking-tight ${chickColor}`}>
          Chick<span className="text-orange">Bazaar</span>
        </span>
        {!compact && (
          <span className={`mt-0.5 text-[9px] font-bold uppercase tracking-[0.2em] ${subColor}`}>
            Live Poultry Market
          </span>
        )}
      </span>
    </span>
  );
}
