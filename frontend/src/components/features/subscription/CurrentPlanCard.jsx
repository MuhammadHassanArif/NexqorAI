import { motion } from "framer-motion";
import { Button } from "../../ui/Button";
import { formatDay } from "../../../utils/formatDay";

// The purple card with the user's current plan and what can be done with it.
export function CurrentPlanCard({ plan, subscription, busy, onUpgrade, onCancel, onResume }) {
  const isPaid = plan.id !== "free";
  const isEnding = Boolean(subscription?.cancelAtPeriodEnd);

  let status = "Free plan";
  if (isPaid) {
    status = isEnding
      ? `Ends on ${formatDay(subscription.currentPeriodEnd)}`
      : `Active until ${formatDay(subscription.currentPeriodEnd)}`;
  }

  return (
    <section className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-linear-to-br from-primary-900 via-primary-700 to-primary-500 p-6 text-white sm:p-8">
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-accent/40 blur-3xl"
        animate={{ x: [0, -20, 0], y: [0, 16, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative">
        <p className="text-sm text-white/70">Your plan</p>
        <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">{plan.name}</h2>
        <p className="mt-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-medium">{status}</p>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/80">{plan.description}</p>
        {isPaid && (
          <p className="mt-2 text-sm text-white/70">
            {subscription.billing === "yearly" ? "Billed once a year" : "Billed monthly"}
          </p>
        )}
      </div>

      <div className="relative mt-8 flex flex-col gap-3 sm:flex-row">
        {!isPaid && (
          <Button variant="light" onClick={onUpgrade}>
            See upgrade options
          </Button>
        )}
        {isPaid && isEnding && (
          <Button variant="light" onClick={onResume} loading={busy}>
            Resume plan
          </Button>
        )}
        {isPaid && !isEnding && (
          <Button variant="glass" onClick={onCancel}>
            Cancel plan
          </Button>
        )}
      </div>
    </section>
  );
}