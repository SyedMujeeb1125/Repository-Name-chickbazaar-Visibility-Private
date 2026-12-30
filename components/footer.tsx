import Link from "next/link";
import { Mail, MapPin, MousePointer2 } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

const portalLinks = [
  { href: "/login/farm", label: "Farm Owner Portal" },
  { href: "/login/distributor", label: "Distributor Portal" },
  { href: "/login/wholesaler", label: "Wholesaler Portal" },
  { href: "/login/retailer", label: "Retailer Portal" },
];

const companyLinks = [
  { href: "/", label: "Home" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/for-farmers", label: "For Farm Owners" },
  { href: "/for-distributors", label: "For Distributors" },
  { href: "/for-retailers", label: "For Retailers" },
  { href: "/faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" },
];

const legalLinks = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/delivery-policy", label: "Delivery Policy" },
  { href: "/refund-policy", label: "Refund Policy" },
];

export function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr]">
          <div>
            <Link href="/" aria-label="ChickBazaar home" className="inline-flex">
              <BrandLogo variant="light" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/70">
              India&apos;s B2B live chicken marketplace connecting poultry farms,
              partner distributors, wholesalers, and retail shops through daily
              kilogram-based trading.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 font-bold text-emerald-300">
                <MapPin size={12} /> Bengaluru Live
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-white/65">
                Hyderabad · Pune · Chennai soon
              </span>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange">
              Partner Portals
            </p>
            <div className="mt-4 grid gap-2.5">
              {portalLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm text-white/75 transition hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange">
              Explore
            </p>
            <div className="mt-4 grid gap-2.5">
              {companyLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm text-white/75 transition hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange">
              Get in Touch
            </p>
            <div className="mt-4 grid gap-3 text-sm text-white/75">
              <a
                href="mailto:info@chickbazaar.com"
                className="flex items-center gap-2 transition hover:text-white"
              >
                <Mail size={15} className="text-orange" /> info@chickbazaar.com
              </a>
              <a
                href="https://www.chickbazaar.com"
                className="flex items-center gap-2 transition hover:text-white"
              >
                <MousePointer2 size={15} className="text-orange" /> www.chickbazaar.com
              </a>
            </div>
            <div className="mt-6">
              <Link
                href="/register"
                className="inline-flex items-center rounded-lg bg-orange px-4 py-2 text-xs font-bold text-white transition hover:bg-orange/90"
              >
                Register Your Business
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row">
          <p>
            © {new Date().getFullYear()} ChickBazaar · FruitGlobe International Private Limited. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            {legalLinks.map((link) => (
              <Link key={link.href} href={link.href} className="transition hover:text-white">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
