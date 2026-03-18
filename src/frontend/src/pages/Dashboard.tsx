import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Droplets } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { HabitDayEntry } from "../backend.d";
import { HabitCard } from "../components/HabitCard";
import { useGetEntry, useSaveEntry } from "../hooks/useQueries";

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_ENTRY: HabitDayEntry = {
  date: todayDate(),
  exercise: false,
  studyHours: 0n,
  waterGlasses: 0n,
  noPhoneBeforeSleep: false,
  meditation: false,
  dailyGoal: "",
  reflection: "",
};

const WATER_GLASS_INDICES = [0, 1, 2, 3, 4, 5, 6, 7];

export function Dashboard() {
  const today = todayDate();
  const { data: fetchedEntry, isLoading } = useGetEntry(today);
  const saveEntry = useSaveEntry();

  const [entry, setEntry] = useState<HabitDayEntry>(DEFAULT_ENTRY);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isInitialized = useRef(false);

  useEffect(() => {
    if (fetchedEntry !== undefined && !isInitialized.current) {
      isInitialized.current = true;
      if (fetchedEntry) {
        setEntry(fetchedEntry);
      } else {
        setEntry({ ...DEFAULT_ENTRY, date: today });
      }
    }
  }, [fetchedEntry, today]);

  const scheduleSave = useCallback(
    (updated: HabitDayEntry) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(async () => {
        try {
          await saveEntry.mutateAsync({ date: today, entry: updated });
          toast.success("Saved", { duration: 1500 });
        } catch {
          toast.error("Failed to save");
        }
      }, 800);
    },
    [saveEntry, today],
  );

  const update = useCallback(
    (patch: Partial<HabitDayEntry>) => {
      setEntry((prev) => {
        const next = { ...prev, ...patch };
        scheduleSave(next);
        return next;
      });
    },
    [scheduleSave],
  );

  const habitsCompleted = [
    entry.exercise,
    Number(entry.studyHours) > 0,
    Number(entry.waterGlasses) >= 8,
    entry.noPhoneBeforeSleep,
    entry.meditation,
  ].filter(Boolean).length;

  const totalHabits = 5;
  const progressPct = Math.round((habitsCompleted / totalHabits) * 100);

  if (isLoading) {
    return (
      <div className="space-y-4 p-6" data-ocid="dashboard.loading_state">
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div data-ocid="dashboard.section">
      {/* Hero band */}
      <div className="bg-hero border-b border-border px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="text-3xl font-bold text-foreground leading-tight">
              Good{" "}
              {new Date().getHours() < 12
                ? "morning"
                : new Date().getHours() < 18
                  ? "afternoon"
                  : "evening"}
              ! 👋
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-card border border-border rounded-xl px-6 py-4 min-w-[220px] shadow-xs"
          >
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Today's Progress
            </p>
            <Progress value={progressPct} className="h-2 mb-2" />
            <p className="text-sm font-medium text-foreground">
              {habitsCompleted}/{totalHabits} Habits Done &middot; {progressPct}
              % Complete
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Today's Habits */}
          <div className="lg:col-span-2 space-y-4">
            <div>
              <h2 className="text-xl font-bold text-foreground">
                Today's Habits
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Check off each habit as you complete it
              </p>
            </div>

            <div className="space-y-3" data-ocid="habit.list">
              <HabitCard
                icon="🏃"
                title="Exercise"
                subtitle="Stay active every day"
                completed={entry.exercise}
                onToggle={() => update({ exercise: !entry.exercise })}
                ocid="habit.toggle.1"
                index={1}
              />
              <HabitCard
                icon="📚"
                title="Study"
                subtitle={
                  Number(entry.studyHours) > 0
                    ? `${Number(entry.studyHours)} hour${Number(entry.studyHours) !== 1 ? "s" : ""} logged`
                    : "Log your study hours"
                }
                completed={Number(entry.studyHours) > 0}
                onToggle={() =>
                  update({ studyHours: Number(entry.studyHours) > 0 ? 0n : 1n })
                }
                ocid="habit.toggle.2"
                index={2}
              >
                {Number(entry.studyHours) > 0 && (
                  <div className="flex items-center gap-2">
                    <Label
                      htmlFor="study-hours"
                      className="text-xs text-muted-foreground whitespace-nowrap"
                    >
                      Hours:
                    </Label>
                    <Input
                      id="study-hours"
                      type="number"
                      min={0}
                      max={24}
                      value={Number(entry.studyHours)}
                      onChange={(e) =>
                        update({
                          studyHours: BigInt(
                            Math.max(0, Number.parseInt(e.target.value) || 0),
                          ),
                        })
                      }
                      className="h-7 w-20 text-sm"
                      data-ocid="habit.input"
                    />
                  </div>
                )}
              </HabitCard>

              {/* Water intake */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 3 * 0.06, duration: 0.3 }}
                className="bg-card border border-border rounded-lg px-4 py-3 shadow-xs"
                data-ocid="habit.item.3"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`flex items-center justify-center w-10 h-10 rounded-full text-xl shrink-0 transition-colors ${Number(entry.waterGlasses) >= 8 ? "bg-primary/15" : "bg-secondary"}`}
                  >
                    💧
                  </div>
                  <div className="flex-1">
                    <p
                      className={`font-semibold text-sm ${Number(entry.waterGlasses) >= 8 ? "line-through text-muted-foreground" : ""}`}
                    >
                      Water Intake
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {Number(entry.waterGlasses)}/8 glasses
                    </p>
                    <fieldset
                      className="flex gap-1 mt-2 border-none p-0 m-0"
                      aria-label="Water glasses counter"
                    >
                      {WATER_GLASS_INDICES.map((i) => (
                        <button
                          key={`glass-${i}`}
                          type="button"
                          onClick={() =>
                            update({
                              waterGlasses: BigInt(
                                Number(entry.waterGlasses) === i + 1
                                  ? i
                                  : i + 1,
                              ),
                            })
                          }
                          aria-label={`${i + 1} glass${i > 0 ? "es" : ""}`}
                          className="transition-all duration-150"
                        >
                          <Droplets
                            className={`w-4 h-4 transition-colors ${i < Number(entry.waterGlasses) ? "text-primary" : "text-border"}`}
                          />
                        </button>
                      ))}
                    </fieldset>
                  </div>
                </div>
              </motion.div>

              <HabitCard
                icon="📵"
                title="No Phone Before Sleep"
                subtitle="Improve your sleep quality"
                completed={entry.noPhoneBeforeSleep}
                onToggle={() =>
                  update({ noPhoneBeforeSleep: !entry.noPhoneBeforeSleep })
                }
                ocid="habit.toggle.4"
                index={4}
              />
              <HabitCard
                icon="🧘"
                title="Meditation"
                subtitle="Find your inner calm"
                completed={entry.meditation}
                onToggle={() => update({ meditation: !entry.meditation })}
                ocid="habit.toggle.5"
                index={5}
              />
            </div>
          </div>

          {/* Right sidebar */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="bg-card border border-border rounded-xl p-5 shadow-xs"
              data-ocid="goal.card"
            >
              <h3 className="font-semibold text-sm text-foreground mb-1">
                🔥 Today's Goal
              </h3>
              <p className="text-xs text-muted-foreground mb-3">
                What's your main focus today?
              </p>
              <Input
                placeholder="e.g. Complete 2 chapters of my book"
                value={entry.dailyGoal}
                onChange={(e) => update({ dailyGoal: e.target.value })}
                className="text-sm"
                data-ocid="goal.input"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="bg-card border border-border rounded-xl p-5 shadow-xs"
              data-ocid="reflection.card"
            >
              <h3 className="font-semibold text-sm text-foreground mb-1">
                💭 Reflection Journal
              </h3>
              <p className="text-xs text-muted-foreground mb-3">
                How did today go?
              </p>
              <Textarea
                placeholder="Write your thoughts here..."
                value={entry.reflection}
                onChange={(e) => update({ reflection: e.target.value })}
                className="text-sm resize-none h-28"
                data-ocid="reflection.textarea"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
