export const config = {
  isDevelopment:
    process.env.NODE_ENV === "development",

  bypassPayments:
    process.env.NODE_ENV === "development" &&
    process.env.PAYMENT_MODE === "bypass",
};