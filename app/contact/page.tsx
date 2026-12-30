import type { Metadata } from "next";
import { Mail, MousePointer2 } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "Contact",
  description: "Reach ChickBazaar support, onboarding, farm partnerships, and enterprise sales."
};

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact Us" title="Talk to the ChickBazaar Team">
        For retailer onboarding, farm partnerships, delivery coordination, or enterprise procurement inquiries, reach out directly.
      </PageHero>
      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-extrabold text-navy">Business &amp; Support</h2>
            <p className="mt-2 text-sm text-slate-600">
              Operated by FruitGlobe International Private Limited.
            </p>
            <div className="mt-5 grid gap-3 text-sm text-slate-700">
              <a href="mailto:info@chickbazaar.com" className="flex items-center gap-2 font-semibold text-navy hover:text-orange">
                <Mail size={16} /> info@chickbazaar.com
              </a>
              <a href="https://www.chickbazaar.com" className="flex items-center gap-2 font-semibold text-navy hover:text-orange">
                <MousePointer2 size={16} /> www.chickbazaar.com
              </a>
            </div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-extrabold text-navy">Operating Hours</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Order placement and cut-off windows follow your active city&apos;s published business schedule in IST (Asia/Kolkata).
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Existing retailers can raise order and billing queries from their dashboard or registered contact channel.
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
