import Image from "next/image";

type Props = {
  variant?: "dark" | "light";
  compact?: boolean;
};

/**
 * ChickBazaar Brand Logo featuring our custom geometric rooster emblem
 * paired tightly with crisp live wordmark typography.
 */
export function BrandLogo({ variant = "dark", compact = false }: Props) {
  const chickColor = variant === "light" ? "text-white" : "text-navy";
  const subColor = variant === "light" ? "text-white/65" : "text-slate-500";

  return (
    <span className="inline-flex items-center gap-0 select-none">
      {variant === "light" ? (
        <span className="mr-2 grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-white shadow-sm">
          <Image
            src="/chickbazaar-emblem.jpg"
            alt="ChickBazaar emblem"
            width={44}
            height={44}
            priority
            className="h-full w-full scale-125 object-contain"
          />
        </span>
      ) : (
        <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden">
          <Image
            src="/chickbazaar-emblem.jpg"
            alt="ChickBazaar emblem"
            width={48}
            height={48}
            priority
            className="h-full w-full scale-125 object-contain mix-blend-multiply"
          />
        </span>
      )}

      <span className={`flex flex-col leading-none ${variant === "dark" ? "-ml-2" : ""}`}>
        <span className={`text-[21px] font-black tracking-[-0.03em] ${chickColor}`}>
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
