import Image from "next/image";

type Props = {
  variant?: "dark" | "light";
  compact?: boolean;
};

/**
 * ChickBazaar Brand Logo featuring our custom geometric rooster emblem
 * paired with crisp live wordmark typography.
 */
export function BrandLogo({ variant = "dark", compact = false }: Props) {
  const chickColor = variant === "light" ? "text-white" : "text-navy";
  const subColor = variant === "light" ? "text-white/65" : "text-slate-500";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {variant === "light" ? (
        <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-white p-0.5 shadow-sm">
          <Image
            src="/chickbazaar-emblem.jpg"
            alt="ChickBazaar emblem"
            width={40}
            height={40}
            priority
            className="h-full w-full object-contain"
          />
        </span>
      ) : (
        <Image
          src="/chickbazaar-emblem.jpg"
          alt="ChickBazaar emblem"
          width={42}
          height={42}
          priority
          className="h-10 w-10 shrink-0 object-contain mix-blend-multiply"
        />
      )}

      <span className="flex flex-col leading-none">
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
