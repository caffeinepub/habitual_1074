import { Skeleton } from "@/components/ui/skeleton";
import {
  BookOpen,
  Brain,
  Droplets,
  Dumbbell,
  Flame,
  Smartphone,
} from "lucide-react";
import { motion } from "motion/react";
import type { HabitDayEntry } from "../backend.d";
import { useCalculateStreaks, useGetEntriesInRange } from "../hooks/useQueries";

function StatCard({
  icon,
  label,
  streak,
  index,
}: { icon: React.ReactNode; label: string; streak: number; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.3 }}
      className="bg-card border border-border rounded-xl p-5 shadow-xs flex items-center gap-4"
      data-ocid={`analytics.item.${index}`}
    >
      <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center text-primary">
        {icon}
      </div>
      <div>
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
        <p className="text-2xl font-bold text-foreground">{streak}</p>
        <p className="text-xs text-muted-foreground">
          {streak === 1 ? "day" : "days"} streak
        </p>
      </div>
    </motion.div>
  );
}

export function Analytics() {
  const { data: streaks, isLoading: streaksLoading } = useCalculateStreaks();

  const today = new Date();
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 6);
  const startDate = weekAgo.toISOString().slice(0, 10);
  const endDate = today.toISOString().slice(0, 10);
  const { data: weekEntries, isLoading: weekLoading } = useGetEntriesInRange(
    startDate,
    endDate,
  );

  const maxStreak = streaks
    ? Math.max(
        Number(streaks.exerciseStreak),
        Number(streaks.studyStreak),
        Number(streaks.waterStreak),
        Number(streaks.noPhoneStreak),
        Number(streaks.meditationStreak),
      )
    : 0;

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekAgo);
    d.setDate(d.getDate() + i);
    return d.toISOString().slice(0, 10);
  });

  const entriesByDate: Record<string, HabitDayEntry> = {};
  if (weekEntries) {
    for (const e of weekEntries) {
      entriesByDate[e.date] = e;
    }
  }

  return (
    <div
      className="max-w-4xl mx-auto px-4 md:px-6 py-8"
      data-ocid="analytics.section"
    >
      <h2 className="text-xl font-bold text-foreground mb-2">Analytics</h2>
      <p className="text-sm text-muted-foreground mb-6">
        Your habit performance over time
      </p>

      <div className="bg-card border border-border rounded-xl p-5 shadow-xs mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Flame className="w-5 h-5 text-orange-500" />
          <h3 className="font-semibold text-foreground">
            Longest Current Streak
          </h3>
        </div>
        {streaksLoading ? (
          <Skeleton className="h-12 w-32" data-ocid="analytics.loading_state" />
        ) : (
          <p className="text-5xl font-bold text-primary">
            {maxStreak}{" "}
            <span className="text-lg font-medium text-muted-foreground">
              days
            </span>
          </p>
        )}
      </div>

      <h3 className="font-semibold text-foreground mb-3">Streaks by Habit</h3>
      {streaksLoading ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          data-ocid="analytics.loading_state"
        >
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
        </div>
      ) : streaks ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <StatCard
            icon={<Dumbbell className="w-5 h-5" />}
            label="Exercise"
            streak={Number(streaks.exerciseStreak)}
            index={1}
          />
          <StatCard
            icon={<BookOpen className="w-5 h-5" />}
            label="Study"
            streak={Number(streaks.studyStreak)}
            index={2}
          />
          <StatCard
            icon={<Droplets className="w-5 h-5" />}
            label="Water Intake"
            streak={Number(streaks.waterStreak)}
            index={3}
          />
          <StatCard
            icon={<Smartphone className="w-5 h-5" />}
            label="No Phone Before Sleep"
            streak={Number(streaks.noPhoneStreak)}
            index={4}
          />
          <StatCard
            icon={<Brain className="w-5 h-5" />}
            label="Meditation"
            streak={Number(streaks.meditationStreak)}
            index={5}
          />
        </div>
      ) : null}

      <h3 className="font-semibold text-foreground mb-3">Weekly Progress</h3>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-card border border-border rounded-xl p-5 shadow-xs"
        data-ocid="analytics.card"
      >
        {weekLoading ? (
          <Skeleton className="h-24" />
        ) : (
          <div className="flex gap-2 items-end justify-around h-28">
            {weekDays.map((date) => {
              const entry = entriesByDate[date];
              const done = entry
                ? [
                    entry.exercise,
                    Number(entry.studyHours) > 0,
                    Number(entry.waterGlasses) >= 8,
                    entry.noPhoneBeforeSleep,
                    entry.meditation,
                  ].filter(Boolean).length
                : 0;
              const pct = (done / 5) * 100;
              const isToday = date === today.toISOString().slice(0, 10);
              const dayLabel = new Date(`${date}T00:00:00`).toLocaleDateString(
                "en-US",
                { weekday: "short" },
              );
              return (
                <div
                  key={date}
                  className="flex flex-col items-center gap-1 flex-1"
                >
                  <span className="text-xs text-muted-foreground">
                    {done}/5
                  </span>
                  <div
                    className="w-full bg-secondary rounded-full overflow-hidden flex flex-col justify-end"
                    style={{ height: "64px" }}
                  >
                    <div
                      className={`w-full rounded-full transition-all duration-500 ${isToday ? "bg-primary" : "bg-accent/70"}`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span
                    className={`text-xs font-medium ${isToday ? "text-primary" : "text-muted-foreground"}`}
                  >
                    {dayLabel}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
