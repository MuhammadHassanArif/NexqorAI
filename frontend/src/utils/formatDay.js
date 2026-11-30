const dayFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

// "2026-06-04T09:30:00.000Z" -> "4 Jun 2026" (in the visitor's own time zone)
export function formatDay(isoString) {
  if (!isoString) return "";
  return dayFormatter.format(new Date(isoString));
}