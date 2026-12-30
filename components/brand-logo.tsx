import Image from "next/image";

type Props = {
  variant?: "dark" | "light";
  compact?: boolean;
};

/**
 * Unified ChickBazaar Brand Logo using the exact same crisp rounded emblem badge
 * on both light (header) and dark (footer, CRM & Admin sidebars) backgrounds.
 */
export function BrandLogo({ variant = "dark", compact = false }: Props) {
  const chickColor = variant === "light" ? "text-white" : "text-navy";
  const subColor = variant === "light" ? "text-white/65" : "text-slate-500";
  const badgeFrame =
    variant === "light"
      ? "bg-white shadow-sm"
      : "bg-white border border-slate-200/90 shadow-sm";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl ${badgeFrame}`}
      >
        <Image
          src="/chickbazaar-emblem.jpg"
          alt="ChickBazaar emblem"
          width={44}
          height={44}
          priority
          className="h-full w-full scale-125 object-contain"
        />
      </span>

      <span className="flex flex-col leading-none">
        <span className={`text-[21px] font-black tracking-[-0.03em] ${chickColor}`}>
          Chick<span className="text-orange">Bazaar</span>
        </span>
        {!compact && (
          <span className={`mt-0.5 text-[7.5px] font-bold uppercase tracking-[0.14em] ${subColor}`}>
            India&apos;s B2B Poultry Marketplace
          </span>
        )}
      </span>
    </span>
  );
}
