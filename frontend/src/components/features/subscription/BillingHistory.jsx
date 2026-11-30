import { formatDay } from "../../../utils/formatDay";
import { formatMoney } from "../../../utils/formatMoney";

// The list of payments. Rows stack on phones, so there is no table that could be wider than the screen.
export function BillingHistory({ invoices }) {
  return (
    <section aria-labelledby="billing-heading">
      <h2 id="billing-heading" className="text-lg font-semibold text-ink sm:text-xl">
        Billing history
      </h2>

      <div className="mt-4 overflow-hidden rounded-3xl border border-line bg-white">
        {invoices.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-ink-soft">
            No payments yet. Your invoices will appear here.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {invoices.map((invoice) => (
              <li
                key={invoice.id}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:gap-6"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{invoice.description}</p>
                  <p className="mt-0.5 text-xs text-ink-soft">{formatDay(invoice.createdAt)}</p>
                </div>

                <p className="text-sm font-semibold tabular-nums text-ink sm:w-24 sm:text-right">
                  {formatMoney(invoice.amountCents, invoice.currency)}
                </p>

                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-success/10 px-2.5 py-1 text-xs font-medium text-success">
                    Paid
                  </span>
                  {invoice.provider === "test" && (
                    <span className="rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700">
                      Test payment
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}