import { Generation } from "../models/Generation.js";
import { getUserPlanState } from "./planService.js";

function startOfCurrentMonthUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

// Generations used this month, and the limit of the user's plan.
// Failed ones do not count, hidden (deleted from history) ones still do.
// The Overview page, the AI modules and the Subscription page all read this,
// so it is the only place that counts usage.
export async function getUsageSummary(userId) {
  const [{ plan }, used] = await Promise.all([
    getUserPlanState(userId),
    Generation.countDocuments({
      user: userId,
      status: { $ne: "failed" },
      createdAt: { $gte: startOfCurrentMonthUtc() },
    }),
  ]);

  return { used, limit: plan.limits.generationsPerMonth };
}