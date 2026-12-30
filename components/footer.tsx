import Link from "next/link";
import { Mail, MousePointer2 } from "lucide-react";

const portalLinks = [
  { href: "/login/farm", label: "Farm Owner Portal" },
  { href: "/login/distributor", label: "Distributor Portal" },
  { href: "/login/wholesaler", label: "Wholesaler Portal" },
  { href: "/login/retailer", label: "Retailer Portal" },
];

const companyLinks = [
  { href: "/how-it-works", label: "How It Works" },
  { href: "/for-farmers", label: "For Farm Owners" },
  { href: "/for-distributors", label: "For Distributors" },
  { href: "/for-retailers", label: "For Retailers" },
  { href: "/faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/delivery-policy", label: "Delivery Policy" },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200/20 bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
        <div>
          <p className="text-xl font-extrabold tracking-tight">ChickBazaar</p>
          <p className="mt-3 max-w-sm text-sm leading-6 text-white/70">
            India&apos;s B2B live chicken marketplace connecting poultry farms,
            partner distributors, wholesalers, and retail shops through daily
            kilogram-based trading. Live in Bengaluru, expanding across India.
          </p>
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
            Company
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
            Contact
          </p>
          <div className="mt-4 grid gap-3 text-sm text-white/75">
            <a
              href="mailto:info@chickbazaar.com"
              className="flex items-center gap-2 transition hover:text-white"
            >
              <Mail size={15} /> info@chickbazaar.com
            </a>
            <a
              href="https://www.chickbazaar.com"
              className="flex items-center gap-2 transition hover:text-white"
            >
              <MousePointer2 size={15} /> www.chickbazaar.com
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-white/55">
        © {new Date().getFullYear()} ChickBazaar · FruitGlobe International Private Limited. All rights reserved.
      </div>
    </footer>
  );
}
