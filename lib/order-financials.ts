export type OrderFinancialInput = {
  requestedWeight?: number | null;
  actualWeight?: number | null;
  ratePerKg?: number | null;

  advanceRequired?: number | null;
  advancePaid?: number | null;

  cashReceived?: number | null;
  upiReceived?: number | null;
};

export type OrderFinancialSummary = {
  estimatedAmount: number;
  finalAmount: number | null;

  advanceRequired: number;
  advancePaid: number;

  cashReceived: number;
  upiReceived: number;

  totalPaid: number;
  balanceDue: number;

  paymentStatus:
    | "unpaid"
    | "partially_paid"
    | "paid";
};

function money(value: unknown): number {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) {
    return 0;
  }

  return Math.max(0, amount);
}

export function calculateEstimatedAmount(
  requestedWeight: unknown,
  ratePerKg: unknown
): number {
  const weight = money(requestedWeight);
  const rate = money(ratePerKg);

  if (weight <= 0 || rate <= 0) {
    return 0;
  }

  return weight * rate;
}

export function calculateFinalAmount(
  actualWeight: unknown,
  ratePerKg: unknown
): number | null {
  const weight = money(actualWeight);
  const rate = money(ratePerKg);

  if (weight <= 0 || rate <= 0) {
    return null;
  }

  return weight * rate;
}

export function calculateTotalPaid(
  advancePaid: unknown,
  cashReceived: unknown,
  upiReceived: unknown
): number {
  return (
    money(advancePaid) +
    money(cashReceived) +
    money(upiReceived)
  );
}

export function calculateBalanceDue(
  billAmount: unknown,
  totalPaid: unknown
): number {
  const bill = money(billAmount);
  const paid = money(totalPaid);

  if (bill <= 0) {
    return 0;
  }

  return Math.max(bill - paid, 0);
}

export function getPaymentStatus(
  billAmount: unknown,
  totalPaid: unknown
): "unpaid" | "partially_paid" | "paid" {
  const bill = money(billAmount);
  const paid = money(totalPaid);

  if (paid <= 0) {
    return "unpaid";
  }

  if (bill > 0 && paid >= bill) {
    return "paid";
  }

  return "partially_paid";
}

export function calculateOrderFinancials(
  input: OrderFinancialInput
): OrderFinancialSummary {
  const requestedWeight = money(input.requestedWeight);

  const actualWeight =
    input.actualWeight == null
      ? null
      : money(input.actualWeight);

  const ratePerKg = money(input.ratePerKg);

  const advanceRequired = money(
    input.advanceRequired
  );

  const advancePaid = money(
    input.advancePaid
  );

  const cashReceived = money(
    input.cashReceived
  );

  const upiReceived = money(
    input.upiReceived
  );

  const estimatedAmount =
    calculateEstimatedAmount(
      requestedWeight,
      ratePerKg
    );

  const finalAmount =
    calculateFinalAmount(
      actualWeight,
      ratePerKg
    );

  const totalPaid =
    calculateTotalPaid(
      advancePaid,
      cashReceived,
      upiReceived
    );

  // Before delivery, use the estimate as the provisional bill.
  // After actual weight is recorded, use the final bill.
  const effectiveBill =
    finalAmount ?? estimatedAmount;

  const balanceDue =
    calculateBalanceDue(
      effectiveBill,
      totalPaid
    );

  const paymentStatus =
    getPaymentStatus(
      effectiveBill,
      totalPaid
    );

  return {
    estimatedAmount,
    finalAmount,

    advanceRequired,
    advancePaid,

    cashReceived,
    upiReceived,

    totalPaid,
    balanceDue,

    paymentStatus,
  };
}