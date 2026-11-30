import { DEFAULT_PLAN_ID, PLANS } from "../config/plans.js";
import { Subscription } from "../models/Subscription.js";

// If a paid period has ended and was not renewed, the user goes back to Free.
async function settleExpiredPeriod(subscription) {
  if (!subscription || subscription.plan === DEFAULT_PLAN_ID) return subscription;
  if (subscription.currentPeriodEnd && subscription.currentPeriodEnd > new Date()) return subscription;

  subscription.plan = DEFAULT_PLAN_ID;
  subscription.status = "canceled";
  subscription.cancelAtPeriodEnd = false;
  await subscription.save();
  return subscription;
}

// The ONE place that decides which plan a user is on right now.
// Usage limits, the project limit and the Subscription page all ask here.
export async function getUserPlanState(userId) {
  const subscription = await settleExpiredPeriod(await Subscription.findOne({ user: userId }));
  const isPaidAndActive =
    subscription && subscription.status === "active" && subscription.plan !== DEFAULT_PLAN_ID;

  const plan = (isPaidAndActive && PLANS[subscription.plan]) || PLANS[DEFAULT_PLAN_ID];
  return { plan, subscription };
}