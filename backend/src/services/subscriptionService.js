import {
  PAID_PLAN_IDS,
  PLANS,
  addBillingPeriod,
  getChargeInCents,
} from "../config/plans.js";
import { Invoice } from "../models/Invoice.js";
import { Project } from "../models/Project.js";
import { Subscription } from "../models/Subscription.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import {
  getPaymentProvider,
  getPaymentsMode,
  getProviderByName,
} from "./payments/paymentProvider.js";
import { getUserPlanState } from "./planService.js";
import { getUsageSummary } from "./usageService.js";

// A plan as the frontend needs it
function planView(plan) {
  return {
    id: plan.id,
    name: plan.name,
    description: plan.description,
    price: plan.price,
    limits: plan.limits,
    features: plan.features,
    featured: Boolean(plan.featured),
    comingSoon: Boolean(plan.comingSoon),
  };
}

function firstDayOfNextMonthUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
}

// Everything the Subscription page shows, in one request.
export async function getSubscriptionOverview(userId) {
  const { plan, subscription } = await getUserPlanState(userId);

  const [usage, projectCount, invoices] = await Promise.all([
    getUsageSummary(userId),
    Project.countDocuments({ user: userId }),
    Invoice.find({ user: userId }).sort({ createdAt: -1 }).limit(12),
  ]);

  return {
    plan: planView(plan),
    subscription:
      plan.id === "free" || !subscription
        ? null
        : {
            billing: subscription.billing,
            currentPeriodEnd: subscription.currentPeriodEnd,
            cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
          },
    usage: { ...usage, resetsAt: firstDayOfNextMonthUtc() },
    projects: { used: projectCount, limit: plan.limits.projects },
    plans: Object.values(PLANS).map(planView),
    invoices: invoices.map((invoice) => invoice.toJSON()),
    paymentsMode: getPaymentsMode(),
  };
}

// Turns a plan on for one billing period and records the payment.
// The test provider calls this straight away. A real provider's webhook would call it too.
export async function activateSubscription({ userId, planId, billing, provider }) {
  const plan = PLANS[planId];
  const periodStart = new Date();
  const periodEnd = addBillingPeriod(periodStart, billing);

  const subscription = await Subscription.findOneAndUpdate(
    { user: userId },
    {
      plan: planId,
      billing,
      status: "active",
      provider,
      currentPeriodStart: periodStart,
      currentPeriodEnd: periodEnd,
      cancelAtPeriodEnd: false,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  await Invoice.create({
    user: userId,
    plan: planId,
    billing,
    description: `${plan.name} plan, ${billing}`,
    amountCents: getChargeInCents(plan, billing),
    provider,
    periodStart,
    periodEnd,
  });

  return subscription;
}

export async function startCheckout(userId, { plan: planId, billing }) {
  if (!PAID_PLAN_IDS.includes(planId)) {
    throw new ApiError(400, "This plan cannot be bought.", { code: "BAD_PLAN" });
  }

  const provider = getPaymentProvider();
  const { plan: currentPlan, subscription } = await getUserPlanState(userId);

  if (currentPlan.id === planId && subscription?.billing === billing) {
    throw new ApiError(
      409,
      subscription.cancelAtPeriodEnd
        ? "You already have this plan. Use Resume plan to keep it."
        : "You already have this plan.",
      { code: "ALREADY_SUBSCRIBED" },
    );
  }

  const user = await User.findById(userId);
  const result = await provider.createCheckout({
    user: { id: user.id, email: user.email, name: user.name },
    plan: PLANS[planId],
    billing,
  });

  if (result.kind === "instant") {
    await activateSubscription({ userId, planId, billing, provider: provider.name });
    return { activated: true };
  }
  // A real provider: the visitor is sent to its payment page
  return { activated: false, url: result.url };
}

export async function cancelSubscription(userId) {
  const { plan, subscription } = await getUserPlanState(userId);
  if (!subscription || plan.id === "free") {
    throw new ApiError(400, "You have no paid plan to cancel.", { code: "NO_PAID_PLAN" });
  }
  if (subscription.cancelAtPeriodEnd) return;

  await getProviderByName(subscription.provider)?.cancelSubscription(subscription);
  subscription.cancelAtPeriodEnd = true;
  await subscription.save();
}

export async function resumeSubscription(userId) {
  const { plan, subscription } = await getUserPlanState(userId);
  if (!subscription || plan.id === "free") {
    throw new ApiError(400, "You have no paid plan to resume.", { code: "NO_PAID_PLAN" });
  }
  subscription.cancelAtPeriodEnd = false;
  await subscription.save();
}