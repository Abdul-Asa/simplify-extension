import { useState } from "react";
import { User, ListChecks, Zap, Moon } from "lucide-react";
import ProfileForm from "./components/ProfileForm";
import JobTracker from "./components/JobTracker";
import AutofillSettings from "./components/AutofillSettings";

type Tab = "profile" | "jobs" | "autofill";

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "jobs", label: "Jobs", icon: ListChecks },
  { id: "autofill", label: "Autofill", icon: Zap },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("profile");

  return (
    <div className="flex flex-col h-[520px] w-[380px] bg-background text-foreground">
      {/* Header */}
      <header className="shrink-0 flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-md bg-gradient-to-br from-violet to-emerald flex items-center justify-center">
            <Moon className="h-3.5 w-3.5 text-background" />
          </div>
          <h1 className="text-sm font-semibold tracking-tight">tired</h1>
        </div>
        <span className="text-[10px] text-muted-foreground tracking-wide uppercase">
          v0.1
        </span>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-hidden">
        {tab === "profile" && <ProfileForm />}
        {tab === "jobs" && <JobTracker />}
        {tab === "autofill" && <AutofillSettings />}
      </main>

      {/* Tab bar */}
      <nav className="shrink-0 border-t border-border flex">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex-1 flex flex-col items-center gap-1 py-2.5 text-[11px] transition-colors cursor-pointer ${
              tab === id
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground/70"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
