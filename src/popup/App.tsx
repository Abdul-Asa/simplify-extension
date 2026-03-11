import { ListChecks, Moon, User, Zap } from "lucide-react";
import { useState } from "react";
import AutofillSettings from "./components/AutofillSettings";
import JobTracker from "./components/JobTracker";
import ProfileForm from "./components/ProfileForm";

type Tab = "profile" | "jobs" | "autofill";

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
	{ id: "profile", label: "Profile", icon: User },
	{ id: "jobs", label: "Jobs", icon: ListChecks },
	{ id: "autofill", label: "Autofill", icon: Zap },
];

export default function App() {
	const [tab, setTab] = useState<Tab>("profile");

	return (
		<div className="flex flex-col h-[540px] w-[400px] bg-background text-foreground">
			{/* Header */}
			<header className="shrink-0 flex items-center justify-between px-5 py-3.5 border-b border-border bg-card/50">
				<div className="flex items-center gap-2.5">
					<div className="h-7 w-7 rounded-lg bg-gradient-to-br from-violet to-emerald flex items-center justify-center shadow-sm">
						<Moon className="h-4 w-4 text-background" />
					</div>
					<h1 className="text-[15px] font-semibold tracking-tight">
						tired
					</h1>
				</div>
				<span className="text-[10px] text-muted-foreground/60 tracking-widest uppercase font-medium">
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
			<nav className="shrink-0 border-t border-border bg-card/30">
				<div className="flex">
					{TABS.map(({ id, label, icon: Icon }) => (
						<button
							key={id}
							onClick={() => setTab(id)}
							className={`flex-1 flex flex-col items-center gap-1 py-3 text-[11px] font-medium transition-colors cursor-pointer ${
								tab === id
									? "text-foreground"
									: "text-muted-foreground hover:text-foreground/70"
							}`}
						>
							<Icon
								className={`h-[18px] w-[18px] ${tab === id ? "text-violet" : ""}`}
							/>
							{label}
						</button>
					))}
				</div>
			</nav>
		</div>
	);
}
