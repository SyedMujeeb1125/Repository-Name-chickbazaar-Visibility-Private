import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description: "Cancellation, weight variance adjustment, and refund terms for ChickBazaar orders."
};

export default function RefundPolicyPage() {
  return (
    <>
      <PageHero eyebrow="Policy" title="Refund & Cancellation Policy">
        Effective terms for order cancellations, advance adjustments, and verified payment refunds.
      </PageHero>
      <Section>
        <div className="mx-auto max-w-3xl space-y-6 text-sm leading-7 text-slate-700">
          <div>
            <h2 className="text-lg font-extrabold text-navy">1. Order Cancellations</h2>
            <p className="mt-2">
              Orders may be cancelled before they are locked for farm procurement or allocated for dispatch. Once procurement or vehicle dispatch begins, cancellation requests are reviewed by operations.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-navy">2. Actual-Weight Billing Adjustments</h2>
            <p className="mt-2">
              Advance payments are adjusted against the final invoice calculated from actual delivered weight. Any excess advance balance is adjusted in the retailer ledger or refunded as applicable.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-navy">3. Refund Processing</h2>
            <p className="mt-2">
              Approved refunds for verified online payments are initiated back to the original payment method through the payment gateway. Settlement timelines depend on the buyer&apos;s bank or payment provider.
            </p>
          </div>
          <p className="rounded-lg bg-slate-50 p-4 text-xs text-slate-500">
            Note: Final commercial policies should be reviewed by qualified legal counsel prior to commercial launch.
          </p>
        </div>
      </Section>
    </>
  );
}
