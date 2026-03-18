import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { HabitDayEntry } from "../backend.d";
import { useGetEntriesInRange } from "../hooks/useQueries";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function getDayStatus(entry: HabitDayEntry | undefined) {
  if (!entry) return "none";
  const done = [
    entry.exercise,
    Number(entry.studyHours) > 0,
    Number(entry.waterGlasses) >= 8,
    entry.noPhoneBeforeSleep,
    entry.meditation,
  ].filter(Boolean).length;
  if (done === 5) return "green";
  if (done > 0) return "yellow";
  return "gray";
}

export function CalendarPage() {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<
    HabitDayEntry | null | undefined
  >(undefined);
  const [dialogOpen, setDialogOpen] = useState(false);

  const startDate = `${viewYear}-${pad(viewMonth + 1)}-01`;
  const lastDay = new Date(viewYear, viewMonth + 1, 0).getDate();
  const endDate = `${viewYear}-${pad(viewMonth + 1)}-${pad(lastDay)}`;

  const { data: entries, isLoading } = useGetEntriesInRange(startDate, endDate);

  const entriesByDate: Record<string, HabitDayEntry> = {};
  if (entries) {
    for (const e of entries) {
      entriesByDate[e.date] = e;
    }
  }

  const firstDow = new Date(viewYear, viewMonth, 1).getDay();
  const days = Array.from({ length: lastDay }, (_, i) => i + 1);

  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else setViewMonth((m) => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else setViewMonth((m) => m + 1);
  }

  const monthName = new Date(viewYear, viewMonth).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div
      className="max-w-4xl mx-auto px-4 md:px-6 py-8"
      data-ocid="calendar.section"
    >
      <h2 className="text-xl font-bold text-foreground mb-6">Habit Calendar</h2>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-xl shadow-xs p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={prevMonth}
            data-ocid="calendar.pagination_prev"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <h3 className="font-semibold text-foreground">{monthName}</h3>
          <Button
            variant="outline"
            size="sm"
            onClick={nextMonth}
            data-ocid="calendar.pagination_next"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="grid grid-cols-7 mb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div
              key={d}
              className="text-center text-xs font-semibold text-muted-foreground py-1"
            >
              {d}
            </div>
          ))}
        </div>

        {isLoading ? (
          <div
            className="grid grid-cols-7 gap-1"
            data-ocid="calendar.loading_state"
          >
            {Array.from({ length: 35 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
              <Skeleton key={i} className="h-10 rounded-md" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDow }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: empty spacers
              <div key={i} />
            ))}
            {days.map((day) => {
              const dateStr = `${viewYear}-${pad(viewMonth + 1)}-${pad(day)}`;
              const status = getDayStatus(entriesByDate[dateStr]);
              const isToday = dateStr === new Date().toISOString().slice(0, 10);
              return (
                <button
                  type="button"
                  key={day}
                  onClick={() => {
                    setSelectedDay(entriesByDate[dateStr] ?? null);
                    setDialogOpen(true);
                  }}
                  className={`relative flex flex-col items-center justify-center h-11 rounded-md text-sm font-medium transition-colors hover:bg-secondary ${isToday ? "ring-2 ring-primary ring-offset-1" : ""}`}
                  data-ocid={`calendar.item.${day}`}
                >
                  <span>{day}</span>
                  {status !== "none" && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                        status === "green"
                          ? "bg-status-green"
                          : status === "yellow"
                            ? "bg-status-yellow"
                            : "bg-status-gray"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex gap-5 mt-5 justify-center">
          {[
            { color: "bg-status-green", label: "All done" },
            { color: "bg-status-yellow", label: "Partial" },
            { color: "bg-status-gray", label: "None" },
          ].map(({ color, label }) => (
            <div
              key={label}
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
              {label}
            </div>
          ))}
        </div>
      </motion.div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-ocid="calendar.dialog">
          <DialogHeader>
            <DialogTitle>Day Summary</DialogTitle>
          </DialogHeader>
          {selectedDay === null ? (
            <p
              className="text-sm text-muted-foreground"
              data-ocid="calendar.empty_state"
            >
              No entry recorded for this day.
            </p>
          ) : selectedDay ? (
            <div className="space-y-3 text-sm">
              {(
                [
                  {
                    icon: "🏃",
                    label: "Exercise",
                    value: selectedDay.exercise ? "Done" : "Not done",
                  },
                  {
                    icon: "📚",
                    label: "Study",
                    value: `${Number(selectedDay.studyHours)} hours`,
                  },
                  {
                    icon: "💧",
                    label: "Water",
                    value: `${Number(selectedDay.waterGlasses)}/8 glasses`,
                  },
                  {
                    icon: "📵",
                    label: "No Phone",
                    value: selectedDay.noPhoneBeforeSleep ? "Done" : "Not done",
                  },
                  {
                    icon: "🧘",
                    label: "Meditation",
                    value: selectedDay.meditation ? "Done" : "Not done",
                  },
                ] as { icon: string; label: string; value: string }[]
              ).map(({ icon, label, value }) => (
                <div key={label} className="flex items-center gap-3">
                  <span className="text-base">{icon}</span>
                  <span className="font-medium flex-1">{label}</span>
                  <span className="text-muted-foreground">{value}</span>
                </div>
              ))}
              {selectedDay.dailyGoal && (
                <div className="pt-2 border-t border-border">
                  <p className="font-medium">🔥 Goal</p>
                  <p className="text-muted-foreground mt-1">
                    {selectedDay.dailyGoal}
                  </p>
                </div>
              )}
              {selectedDay.reflection && (
                <div className="pt-2 border-t border-border">
                  <p className="font-medium">💭 Reflection</p>
                  <p className="text-muted-foreground mt-1">
                    {selectedDay.reflection}
                  </p>
                </div>
              )}
            </div>
          ) : null}
          <Button
            variant="outline"
            onClick={() => setDialogOpen(false)}
            className="mt-2"
            data-ocid="calendar.close_button"
          >
            Close
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
