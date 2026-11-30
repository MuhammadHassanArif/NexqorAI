import { motion } from "framer-motion";
import { EASE_OUT } from "../../animations/motionPresets";
import { cn } from "../../utils/cn";

// A bar that fills smoothly. It turns orange at 80% and red at 100%, so a limit is noticed before it is reached.
export function ProgressBar({ value, max, label, className }) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const barClass = percent >= 100 ? "bg-danger" : percent >= 80 ? "bg-warning" : "bg-primary-500";

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className={cn("h-2 overflow-hidden rounded-full bg-line", className)}
    >
      <motion.div
        className={cn("h-full rounded-full", barClass)}
        initial={{ width: 0 }}
        animate={{ width: `${percent}%` }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
      />
    </div>
  );
}