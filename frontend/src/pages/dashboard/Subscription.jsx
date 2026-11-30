import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Info } from "lucide-react";
import { PageHeader } from "../../components/common/PageHeader";
import { ErrorState } from "../../components/common/ErrorState";
import { Alert } from "../../components/ui/Alert";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { Skeleton } from "../../components/ui/Skeleton";
import { BillingHistory } from "../../components/features/subscription/BillingHistory";
import { CurrentPlanCard } from "../../components/features/subscription/CurrentPlanCard";
import { PlanCard } from "../../components/features/subscription/PlanCard";
import { UsageCard } from "../../components/features/subscription/UsageCard";
import { useApiData } from "../../hooks/useApiData";
import { usePageTitle } from "../../hooks/usePageTitle";
import { subscriptionService } from "../../services/subscriptionService";
import { SPRING } from "../../animations/motionPresets";
import { formatDay } from "../../utils/formatDay";
import { cn } from "../../utils/cn";

const BILLING_OPTIONS = [
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
];

export function Subscription() {
  usePageTitle("Subscription | NexqorAI");

  const { data, error, isLoading, reload } = useApiData(
    () => subscriptionService.getOverview(),
    "subscription",
  );

  const [billing, setBilling] = useState("monthly");
  const [buying, setBuying] = useState(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [dialogState, setDialogState] = useState({ loading: false, error: "" });
  const [resumeBusy, setResumeBusy] = useState(false);
  const [pageError, setPageError] = useState("");
  const [notice, setNotice] = useState("");

  // The green message disappears after a few seconds
  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(""), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  const closeDialogs = () => {
    setBuying(null);
    setCancelOpen(false);
    setDialogState({ loading: false, error: "" });
  };

  const confirmCheckout = async () => {
    setDialogState({ loading: true, error: "" });
    try {
      const result = await subscriptionService.checkout({ plan: buying.id, billing });
      // A real payment provider sends the visitor to its own payment page
      if (result.url) {
        window.location.assign(result.url);
        return;
      }
      const planName = buying.name;
      closeDialogs();
      setNotice(`You are now on the ${planName} plan.`);
      reload();
    } catch (requestError) {
      setDialogState({ loading: false, error: requestError.message });
    }
  };

  const confirmCancel = async () => {
    setDialogState({ loading: true, error: "" });
    try {
      await subscriptionService.cancel();
      closeDialogs();
      setNotice("Your plan will not renew. You keep it until the end of the period.");
      reload();
    } catch (requestError) {
      setDialogState({ loading: false, error: requestError.message });
    }
  };

  const resumePlan = async () => {
    setPageError("");
    setResumeBusy(true);
    try {
      await subscriptionService.resume();
      setNotice("Your plan will continue.");
      reload();
    } catch (requestError) {
      setPageError(requestError.message);
    } finally {
      setResumeBusy(false);
    }
  };

  const scrollToPlans = () => {
    document.getElementById("plans")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const showSkeleton = isLoading && !data;

  const buyingPrice = buying
    ? billing === "yearly"
      ? `$${buying.price.yearly * 12} billed once a year`
      : `$${buying.price.monthly} per month`
    : "";

  let content;
  if (error && !data) {
    content = <ErrorState message={error.message} onRetry={reload} />;
  } else if (showSkeleton) {
    content = (
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-64 rounded-3xl" />
          <Skeleton className="h-64 rounded-3xl" />
        </div>
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    );
  } else {
    content = (
      <>
        {data.paymentsMode === "test" && (
          <p className="flex items-start gap-3 rounded-2xl bg-primary-50 px-4 py-3 text-sm text-primary-700">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Test mode: no real payment is taken. A plan changes right away, so you can try the whole flow.
          </p>
        )}
        {data.paymentsMode === "disabled" && (
          <p className="flex items-start gap-3 rounded-2xl bg-primary-50 px-4 py-3 text-sm text-primary-700">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Payments are not connected yet, so plans cannot be bought for now.
          </p>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <CurrentPlanCard
            plan={data.plan}
            subscription={data.subscription}
            busy={resumeBusy}
            onUpgrade={scrollToPlans}
            onCancel={() => setCancelOpen(true)}
            onResume={resumePlan}
          />
          <UsageCard usage={data.usage} projects={data.projects} />
        </div>

        <section id="plans" aria-labelledby="plans-heading" className="scroll-mt-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="plans-heading" className="text-lg font-semibold text-ink sm:text-xl">
                Choose your plan
              </h2>
              <p className="mt-1 text-sm text-ink-soft">Yearly billing is cheaper per month.</p>
            </div>

            <div
              role="group"
              aria-label="Billing period"
              className="inline-flex self-start rounded-full border border-line bg-white p-1"
            >
              {BILLING_OPTIONS.map((option) => {
                const isActive = billing === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setBilling(option.id)}
                    className="relative rounded-full px-5 py-2 text-sm font-semibold outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary-500"
                  >
                    {isActive && (
                      <motion.span
                        layoutId="subscription-billing-pill"
                        transition={SPRING}
                        className="absolute inset-0 rounded-full bg-primary-500"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={cn(
                        "relative z-10 transition-colors",
                        isActive ? "text-white" : "text-ink-soft",
                      )}
                    >
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 grid items-stretch gap-6 md:grid-cols-2 xl:grid-cols-3">
            {data.plans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                billing={billing}
                isCurrent={plan.id === data.plan.id}
                paymentsMode={data.paymentsMode}
                onSelect={setBuying}
              />
            ))}
          </div>
        </section>

        <BillingHistory invoices={data.invoices} />
      </>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Subscription" description="Your plan, your usage and your payments." />

      {notice && (
        <p
          role="status"
          className="flex items-start gap-3 rounded-2xl bg-success/10 px-4 py-3 text-sm text-ink"
        >
          <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
          {notice}
        </p>
      )}
      <Alert message={pageError} />

      {content}

      <ConfirmDialog
        open={Boolean(buying)}
        onClose={closeDialogs}
        onConfirm={confirmCheckout}
        tone="primary"
        title={buying ? `Upgrade to ${buying.name}?` : ""}
        description={
          data?.paymentsMode === "test"
            ? `${buyingPrice}. Test mode: no real payment is taken, and your plan changes right away.`
            : `${buyingPrice}.`
        }
        confirmLabel={buying ? `Upgrade to ${buying.name}` : "Upgrade"}
        loading={dialogState.loading}
        error={dialogState.error}
      />

      <ConfirmDialog
        open={cancelOpen}
        onClose={closeDialogs}
        onConfirm={confirmCancel}
        title="Cancel your plan?"
        description={
          data?.subscription
            ? `You keep ${data.plan.name} until ${formatDay(data.subscription.currentPeriodEnd)}. After that you go back to the Free plan.`
            : ""
        }
        confirmLabel="Cancel plan"
        loading={dialogState.loading}
        error={dialogState.error}
      />
    </div>
  );
}