import mongoose from "mongoose";
import { PLANS } from "../config/plans.js";

// One document per user who has ever bought a plan (PDF: subscriptions collection).
// A user without a document is simply on the Free plan.
const subscriptionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    plan: { type: String, enum: Object.keys(PLANS), default: "free" },
    billing: { type: String, enum: ["monthly", "yearly"], default: "monthly" },
    status: { type: String, enum: ["active", "canceled"], default: "active" },
    // Which payment provider created it ("test" now, a real one later)
    provider: { type: String, maxlength: 40, default: "test" },
    providerCustomerId: { type: String, maxlength: 120 },
    providerSubscriptionId: { type: String, maxlength: 120 },
    currentPeriodStart: { type: Date },
    currentPeriodEnd: { type: Date },
    // The plan keeps working until currentPeriodEnd, then the user goes back to Free
    cancelAtPeriodEnd: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Subscription = mongoose.model("Subscription", subscriptionSchema);