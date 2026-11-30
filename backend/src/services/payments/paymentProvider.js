import { env } from "../../config/env.js";
import { ApiError } from "../../utils/ApiError.js";
import { testProvider } from "./testProvider.js";

// The payment companies we can use. PAYMENTS_PROVIDER in .env chooses one.
// To add a real one (Stripe, Paddle, ...), create a file like testProvider.js and list it here.
const PROVIDERS = { test: testProvider };

// "test", or "disabled" when no provider is switched on
export function getPaymentsMode() {
  return PROVIDERS[env.paymentsProvider] ? env.paymentsProvider : "disabled";
}

export function getPaymentProvider() {
  const provider = PROVIDERS[env.paymentsProvider];
  if (!provider) {
    throw new ApiError(503, "Payments are not available yet.", { code: "PAYMENTS_DISABLED" });
  }
  return provider;
}

// For an existing subscription, which may belong to a provider that is switched off now
export function getProviderByName(name) {
  return PROVIDERS[name] ?? null;
}