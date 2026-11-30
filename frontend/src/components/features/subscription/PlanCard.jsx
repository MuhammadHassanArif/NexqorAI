import { Check } from "lucide-react";
import { AnimatedNumber } from "../../animated/AnimatedNumber";
import { Button } from "../../ui/Button";
import { cn } from "../../../utils/cn";

// One plan on the Subscription page. The button depends on the situation:
// current plan, coming soon, payments off, or "Upgrade".
export function PlanCard({ plan, billing, isCurrent, paymentsMode, onSelect }) {
  const featured = Boolean(plan.featured);

  let action;
  if (isCurrent) {
    action = (
      <Button variant="outline" disabled className="w-full">
        Current plan
      </Button>
    );
  } else if (plan.comingSoon) {
    action = (
      <Button variant="outline" disabled className="w-full">
        Coming soon
      </Button>
    );
  } else if (plan.id === "free") {
    action = (
      <Button variant="outline" disabled className="w-full">
        Free plan
      </Button>
    );
  } else if (paymentsMode === "disabled") {
    action = (
      <Button variant="outline" disabled className="w-full">
        Payments coming soon
      </Button>
    );
  } else {
    action = (
      <Button variant={featured ? "light" : "primary"} onClick={() => onSelect(plan)} className="w-full">
        Upgrade to {plan.name}
      </Button>
    );
  }

  return (
    <article
      className={cn(
        "relative flex h-full flex-col rounded-3xl border p-6 sm:p-7",
        featured
          ? "border-transparent bg-linear-to-br from-primary-800 via-primary-700 to-primary-500 text-white shadow-glass"
          : "border-line bg-white",
        isCurrent && !featured && "ring-2 ring-primary-500",
        isCurrent && featured && "ring-2 ring-white/70 ring-offset-2 ring-offset-primary-700",
      )}
    >
      {(featured || isCurrent) && (
        <span
          className={cn(
            "absolute right-5 top-5 rounded-full px-3 py-1 text-xs font-semibold",
            featured ? "bg-white/15 text-white" : "bg-primary-50 text-primary-700",
          )}
        >
          {isCurrent ? "Your plan" : "Most popular"}
        </span>
      )}

      <h3 className="text-xl font-semibold">{plan.name}</h3>
      <p className={cn("mt-2 text-sm", featured ? "text-white/80" : "text-ink-soft")}>{plan.description}</p>

      <div className="mt-6 flex items-baseline gap-1">
        {plan.price ? (
          <>
            <span className="text-4xl font-semibold">
              $<AnimatedNumber value={plan.price[billing]} />
            </span>
            <span className={cn("text-sm", featured ? "text-white/70" : "text-ink-soft")}>/month</span>
          </>
        ) : (
          <span className="text-4xl font-semibold">Soon</span>
        )}
      </div>
      <p className={cn("mt-1 h-5 text-xs", featured ? "text-white/70" : "text-ink-soft")}>
        {plan.price && plan.price.monthly > 0
          ? billing === "yearly"
            ? `Billed once a year ($${plan.price.yearly * 12})`
            : "Billed monthly"
          : ""}
      </p>

      <ul className="mt-6 flex-1 space-y-3">
        {plan.features.map((feature) => (
          <li key={feature} className="flex gap-3 text-sm">
            <Check
              className={cn("mt-0.5 size-4 shrink-0", featured ? "text-white" : "text-primary-600")}
              aria-hidden="true"
            />
            <span className={featured ? "text-white/90" : "text-ink"}>{feature}</span>
          </li>
        ))}
      </ul>

      <div className="mt-8">{action}</div>
    </article>
  );
}