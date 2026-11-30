// The plans: the single source of truth for limits, prices and features.
// PLACEHOLDER numbers. Decide the real ones before launch and change them only here.
// (The Home page pricing in frontend/src/constants/plans.js is a copy for visitors who are not logged in,
// keep its numbers the same.)
export const PLANS = {
  free: {
    id: "free",
    name: "Free",
    description: "Try the text modules on a real project.",
    price: { monthly: 0, yearly: 0 },
    // projects: null means "no limit" (a safety cap in projectService still applies)
    limits: { generationsPerMonth: 500, projects: 3 },
    features: [
      "500 AI generations each month",
      "Up to 3 projects",
      "Business Analyst, Project Manager, Documentation and Code modules",
      "Generation history",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    featured: true,
    description: "For people who ship with AI every week.",
    // Per month. A yearly plan is charged once: price.yearly x 12.
    price: { monthly: 19, yearly: 15 },
    limits: { generationsPerMonth: 5000, projects: null },
    features: [
      "5,000 AI generations each month",
      "Unlimited projects",
      "All six modules, including Creative Studio",
      "Export where supported",
      "Priority processing",
    ],
  },
  team: {
    id: "team",
    name: "Team",
    comingSoon: true,
    description: "Shared workspaces for small agencies.",
    price: null,
    limits: { generationsPerMonth: 5000, projects: null },
    features: ["Shared projects and history", "Roles and invitations", "Team usage overview"],
  },
};

export const DEFAULT_PLAN_ID = "free";

// Plans that can be bought now
export const PAID_PLAN_IDS = Object.values(PLANS)
  .filter((plan) => plan.id !== DEFAULT_PLAN_ID && !plan.comingSoon)
  .map((plan) => plan.id);

// Even a plan with "unlimited" projects has a safety cap
export const PROJECT_SAFETY_CAP = 100;

// How much is charged, in cents: monthly = the monthly price, yearly = 12 months at the yearly price
export function getChargeInCents(plan, billing) {
  if (!plan.price) return 0;
  return billing === "yearly" ? plan.price.yearly * 12 * 100 : plan.price.monthly * 100;
}

// One month or one year later. If the day does not exist in that month (31 Jan + 1 month), the last day is used.
export function addBillingPeriod(date, billing) {
  const result = new Date(date);
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + (billing === "yearly" ? 12 : 1));
  const daysInTargetMonth = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
  ).getUTCDate();
  result.setUTCDate(Math.min(day, daysInTargetMonth));
  return result;
}