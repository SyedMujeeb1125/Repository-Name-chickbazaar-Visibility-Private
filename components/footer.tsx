import Link from "next/link";
import { Mail, MousePointer2 } from "lucide-react";

const platformLinks = [
  { href: "/login/farm", label: "Farm Owner Login & CRM" },
  { href: "/login/distributor", label: "Distributor Login & CRM" },
  { href: "/login/wholesaler", label: "Wholesaler Login & CRM" },
  { href: "/login/retailer", label: "Retailer Login & CRM" },
  { href: "/admin/login", label: "Admin Login & Control Tower" },
];

const infoLinks = [
  { href: "/", label: "Home" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/for-farmers", label: "For Farm Owners" },
  { href: "/for-distributors", label: "For Distributors & Wholesalers" },
  { href: "/for-retailers", label: "For Retailers" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/faqs", label: "FAQs" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.3fr_1fr_1fr_1fr] lg:px-8">
        <div>
          <p className="text-xl font-extrabold">ChickBazaar</p>
          <p className="mt-3 max-w-sm text-sm leading-6 text-white/75">
            Live chicken marketplace connecting Farm Owners, Distributors &amp; Wholesalers
            with vehicles, and Retailers through 1-click daily inventory and requirement updates.
          </p>
        </div>

        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange">Dashboards</p>
          <div className="mt-4 grid gap-2">
            {platformLinks.map((link) => (
              <Link key={link.href} href={link.href} className="text-sm text-white/75 hover:text-white">
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange">Platform</p>
          <div className="mt-4 grid gap-2">
            {infoLinks.map((link) => (
              <Link key={link.href} href={link.href} className="text-sm text-white/75 hover:text-white">
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange">Contact</p>
          <div className="mt-4 grid gap-3 text-sm text-white/75">
            <a href="mailto:info@chickbazaar.com" className="flex items-center gap-2 hover:text-white">
              <Mail size={16} /> info@chickbazaar.com
            </a>
            <a href="https://www.chickbazaar.com" className="flex items-center gap-2 hover:text-white">
              <MousePointer2 size={16} /> www.chickbazaar.com
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-white/60">
        © {new Date().getFullYear()} ChickBazaar — FruitGlobe International Private Limited. All rights reserved.
      </div>
    </footer>
  );
}
