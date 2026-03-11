import { useState, useEffect } from "react";
import { Zap, Keyboard, Info } from "lucide-react";
import { Button } from "./ui/button";

interface AutofillConfig {
  enabled: boolean;
  showFloatingButton: boolean;
  autoDetect: boolean;
}

const DEFAULT_CONFIG: AutofillConfig = {
  enabled: true,
  showFloatingButton: true,
  autoDetect: true,
};

function getConfig(): Promise<AutofillConfig> {
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    return chrome.storage.local.get("autofillConfig").then((r) => r.autofillConfig ?? DEFAULT_CONFIG);
  }
  const val = localStorage.getItem("autofillConfig");
  return Promise.resolve(val ? JSON.parse(val) : DEFAULT_CONFIG);
}

function saveConfig(config: AutofillConfig): Promise<void> {
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    return chrome.storage.local.set({ autofillConfig: config }) as unknown as Promise<void>;
  }
  localStorage.setItem("autofillConfig", JSON.stringify(config));
  return Promise.resolve();
}

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <label className="flex items-start gap-3 p-3 rounded-lg border border-border/60 bg-card cursor-pointer hover:bg-secondary/20 transition-colors">
      <div className="pt-0.5">
        <button
          role="switch"
          aria-checked={checked}
          onClick={() => onChange(!checked)}
          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${
            checked ? "bg-emerald" : "bg-muted"
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
              checked ? "translate-x-[18px]" : "translate-x-[3px]"
            }`}
          />
        </button>
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
      </div>
    </label>
  );
}

export default function AutofillSettings() {
  const [config, setConfig] = useState<AutofillConfig>(DEFAULT_CONFIG);

  useEffect(() => {
    getConfig().then(setConfig);
  }, []);

  const update = (key: keyof AutofillConfig, value: boolean) => {
    const updated = { ...config, [key]: value };
    setConfig(updated);
    saveConfig(updated);
  };

  const triggerAutofill = () => {
    if (typeof chrome !== "undefined" && chrome.tabs) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]?.id) {
          chrome.tabs.sendMessage(tabs[0].id, { type: "TRIGGER_AUTOFILL" });
        }
      });
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        <div className="flex items-center gap-2 pb-1">
          <Zap className="h-4 w-4 text-amber" />
          <h2 className="text-sm font-medium">Autofill Settings</h2>
        </div>

        <Toggle
          checked={config.enabled}
          onChange={(v) => update("enabled", v)}
          label="Enable Autofill"
          description="Allow tired to detect and fill application forms on job sites."
        />

        <Toggle
          checked={config.showFloatingButton}
          onChange={(v) => update("showFloatingButton", v)}
          label="Floating Fill Button"
          description="Show a small button on detected job application pages for quick autofill."
        />

        <Toggle
          checked={config.autoDetect}
          onChange={(v) => update("autoDetect", v)}
          label="Auto-detect Forms"
          description="Automatically detect job application forms when you visit a page."
        />

        <div className="pt-2">
          <Button className="w-full" onClick={triggerAutofill}>
            <Zap className="h-4 w-4" /> Fill Current Page
          </Button>
        </div>

        <div className="rounded-lg border border-border/60 bg-card p-3 mt-2">
          <div className="flex items-start gap-2">
            <Keyboard className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium">Keyboard Shortcut</p>
              <p className="text-xs text-muted-foreground mt-1">
                Press <kbd className="px-1.5 py-0.5 rounded bg-muted text-[11px] font-mono">Ctrl+Shift+F</kbd> on any page to trigger autofill.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-amber/20 bg-amber/5 p-3">
          <div className="flex items-start gap-2">
            <Info className="h-4 w-4 text-amber mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">
                <strong className="text-foreground">Supported platforms:</strong> Workday, Lever, Greenhouse, iCIMS, Taleo, BambooHR, SmartRecruiters, Jobvite, and most standard HTML forms.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
