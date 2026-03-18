import { cn } from "@/lib/utils";
import { CheckCircle2, Circle } from "lucide-react";
import { motion } from "motion/react";

interface HabitCardProps {
  icon: string;
  title: string;
  subtitle?: string;
  completed: boolean;
  onToggle: () => void;
  children?: React.ReactNode;
  ocid: string;
  index: number;
}

export function HabitCard({
  icon,
  title,
  subtitle,
  completed,
  onToggle,
  children,
  ocid,
  index,
}: HabitCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
      className={cn(
        "flex items-center gap-4 bg-card border border-border rounded-lg px-4 py-3 shadow-xs transition-all duration-200",
        completed && "border-primary/30 bg-primary/5",
      )}
      data-ocid={`habit.item.${index}`}
    >
      <div
        className={cn(
          "flex items-center justify-center w-10 h-10 rounded-full text-xl shrink-0 transition-colors",
          completed ? "bg-primary/15" : "bg-secondary",
        )}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "font-semibold text-sm leading-tight",
            completed && "line-through text-muted-foreground",
          )}
        >
          {title}
        </p>
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
        )}
        {children && <div className="mt-2">{children}</div>}
      </div>
      <button
        type="button"
        onClick={onToggle}
        aria-label={
          completed ? `Mark ${title} incomplete` : `Mark ${title} complete`
        }
        className="shrink-0 text-muted-foreground hover:text-primary transition-colors"
        data-ocid={ocid}
      >
        {completed ? (
          <CheckCircle2 className="w-6 h-6 text-primary" />
        ) : (
          <Circle className="w-6 h-6" />
        )}
      </button>
    </motion.div>
  );
}
