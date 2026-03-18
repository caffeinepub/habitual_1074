import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  BarChart2,
  Calendar,
  HelpCircle,
  LayoutDashboard,
  Sparkles,
  User,
} from "lucide-react";
import { Suspense, lazy, useState } from "react";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { Dashboard } from "./pages/Dashboard";
import { LoginPage } from "./pages/LoginPage";

// Eagerly load Dashboard (default tab) and LoginPage.
// All other tabs are code-split — they download only when first visited.
const CalendarPage = lazy(() =>
  import("./pages/CalendarPage").then((m) => ({ default: m.CalendarPage })),
);
const Analytics = lazy(() =>
  import("./pages/Analytics").then((m) => ({ default: m.Analytics })),
);
const Profile = lazy(() =>
  import("./pages/Profile").then((m) => ({ default: m.Profile })),
);

// Shared QueryClient with sensible staleTime so re-visiting a tab
// doesn't trigger redundant backend calls within the same session.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000, // 1 minute
      gcTime: 5 * 60_000, // 5 minutes
      retry: 1,
    },
  },
});

type Tab = "dashboard" | "calendar" | "analytics" | "profile";

/** Lightweight placeholder shown while a lazy tab chunk is downloading. */
function TabSkeleton() {
  return (
    <div
      className="max-w-4xl mx-auto px-4 md:px-6 py-8 space-y-4"
      aria-busy="true"
    >
      <Skeleton className="h-8 w-48 rounded-lg" />
      <Skeleton className="h-48 w-full rounded-xl" />
      <Skeleton className="h-24 w-full rounded-xl" />
      <Skeleton className="h-24 w-full rounded-xl" />
    </div>
  );
}

function AppShell() {
  const { identity, isInitializing, loginStatus } = useInternetIdentity();
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground text-sm animate-pulse">
          Loading...
        </div>
      </div>
    );
  }

  if (!identity || loginStatus !== "success") {
    return <LoginPage />;
  }

  const initials = "ME";

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: "calendar",
      label: "Calendar",
      icon: <Calendar className="w-4 h-4" />,
    },
    {
      id: "analytics",
      label: "Analytics",
      icon: <BarChart2 className="w-4 h-4" />,
    },
    { id: "profile", label: "Profile", icon: <User className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-40 bg-card border-b border-border shadow-xs">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground tracking-tight">
              Habitual
            </span>
          </div>

          <nav
            className="hidden md:flex items-center gap-1"
            aria-label="Main navigation"
          >
            {navItems.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                  activeTab === item.id
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary",
                )}
                data-ocid={`nav.${item.id}.link`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              className="hidden md:flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              aria-label="Help"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className="w-8 h-8 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center hover:opacity-90 transition-opacity"
              aria-label="Profile"
              data-ocid="nav.profile.button"
            >
              {initials}
            </button>
          </div>
        </div>

        <div className="md:hidden border-t border-border flex">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "flex-1 flex flex-col items-center gap-0.5 py-2 text-xs font-medium transition-colors",
                activeTab === item.id
                  ? "text-primary"
                  : "text-muted-foreground",
              )}
              data-ocid={`nav.${item.id}.tab`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1">
        {/* Dashboard is eagerly loaded — no Suspense wrapper needed */}
        {activeTab === "dashboard" && <Dashboard />}

        {/* Lazy tabs: each wrapped in Suspense with a skeleton fallback */}
        {activeTab === "calendar" && (
          <Suspense fallback={<TabSkeleton />}>
            <CalendarPage />
          </Suspense>
        )}
        {activeTab === "analytics" && (
          <Suspense fallback={<TabSkeleton />}>
            <Analytics />
          </Suspense>
        )}
        {activeTab === "profile" && (
          <Suspense fallback={<TabSkeleton />}>
            <Profile />
          </Suspense>
        )}
      </main>

      <footer className="border-t border-border bg-card mt-auto">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex gap-4 text-xs text-muted-foreground">
            <span className="hover:text-foreground transition-colors cursor-pointer">
              About
            </span>
            <span className="hover:text-foreground transition-colors cursor-pointer">
              Privacy Policy
            </span>
            <span className="hover:text-foreground transition-colors cursor-pointer">
              Terms
            </span>
            <span className="hover:text-foreground transition-colors cursor-pointer">
              Contact
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              className="hover:text-foreground transition-colors underline underline-offset-2"
              target="_blank"
              rel="noopener noreferrer"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppShell />
      <Toaster />
    </QueryClientProvider>
  );
}
