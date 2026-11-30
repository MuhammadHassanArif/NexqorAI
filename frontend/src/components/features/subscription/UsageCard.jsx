import { ProgressBar } from "../../ui/ProgressBar";
import { formatDay } from "../../../utils/formatDay";

// How much of the plan is used this month. Limits come from the backend, so they always match the real rules.
export function UsageCard({ usage, projects }) {
  const unlimitedProjects = projects.limit === null;

  return (
    <section className="rounded-3xl border border-line bg-white p-6 sm:p-8">
      <h2 className="text-lg font-semibold text-ink">Usage this month</h2>

      <div className="mt-6 space-y-7">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-medium text-ink">AI generations</p>
            <p className="text-sm tabular-nums text-ink-soft">
              <span className="font-semibold text-ink">{usage.used.toLocaleString()}</span> of{" "}
              {usage.limit.toLocaleString()}
            </p>
          </div>
          <ProgressBar value={usage.used} max={usage.limit} label="AI generations used" className="mt-2.5" />
          <p className="mt-2 text-xs text-ink-soft">Resets on {formatDay(usage.resetsAt)}.</p>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-medium text-ink">Projects</p>
            <p className="text-sm tabular-nums text-ink-soft">
              <span className="font-semibold text-ink">{projects.used}</span>
              {unlimitedProjects ? " (no limit)" : ` of ${projects.limit}`}
            </p>
          </div>
          {!unlimitedProjects && (
            <ProgressBar value={projects.used} max={projects.limit} label="Projects used" className="mt-2.5" />
          )}
        </div>
      </div>
    </section>
  );
}