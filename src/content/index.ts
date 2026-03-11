import type { UserProfile } from "../lib/storage";

interface FieldMapping {
  selectors: string[];
  keywords: string[];
  value: (profile: UserProfile) => string;
}

const FIELD_MAPPINGS: FieldMapping[] = [
  {
    selectors: ['input[name*="first" i][name*="name" i]', 'input[id*="first" i][id*="name" i]', 'input[autocomplete="given-name"]'],
    keywords: ["first name", "given name", "first_name", "firstname", "fname"],
    value: (p) => p.firstName,
  },
  {
    selectors: ['input[name*="last" i][name*="name" i]', 'input[id*="last" i][id*="name" i]', 'input[autocomplete="family-name"]'],
    keywords: ["last name", "family name", "last_name", "lastname", "lname", "surname"],
    value: (p) => p.lastName,
  },
  {
    selectors: [
      'input[name*="full" i][name*="name" i]',
      'input[id*="full" i][id*="name" i]',
      'input[autocomplete="name"]',
      'input[name="name"]',
    ],
    keywords: ["full name", "your name", "name"],
    value: (p) => `${p.firstName} ${p.lastName}`.trim(),
  },
  {
    selectors: [
      'input[type="email"]',
      'input[name*="email" i]',
      'input[id*="email" i]',
      'input[autocomplete="email"]',
    ],
    keywords: ["email", "e-mail"],
    value: (p) => p.email,
  },
  {
    selectors: [
      'input[type="tel"]',
      'input[name*="phone" i]',
      'input[id*="phone" i]',
      'input[autocomplete="tel"]',
    ],
    keywords: ["phone", "telephone", "mobile", "cell"],
    value: (p) => p.phone,
  },
  {
    selectors: [
      'input[name*="location" i]',
      'input[name*="city" i]',
      'input[name*="address" i]',
      'input[id*="location" i]',
      'input[autocomplete="address-level2"]',
    ],
    keywords: ["location", "city", "address"],
    value: (p) => p.location,
  },
  {
    selectors: [
      'input[name*="linkedin" i]',
      'input[id*="linkedin" i]',
    ],
    keywords: ["linkedin", "linked in"],
    value: (p) => p.linkedin,
  },
  {
    selectors: [
      'input[name*="website" i]',
      'input[name*="portfolio" i]',
      'input[name*="url" i]',
      'input[id*="website" i]',
      'input[id*="portfolio" i]',
      'input[autocomplete="url"]',
    ],
    keywords: ["website", "portfolio", "personal url", "homepage"],
    value: (p) => p.website,
  },
  {
    selectors: [
      'input[name*="company" i][name*="current" i]',
      'input[name*="employer" i]',
      'input[id*="current" i][id*="company" i]',
    ],
    keywords: ["current company", "current employer", "employer"],
    value: (p) => p.workExperience[0]?.company ?? "",
  },
  {
    selectors: [
      'input[name*="title" i][name*="current" i]',
      'input[name*="job" i][name*="title" i]',
      'input[id*="current" i][id*="title" i]',
    ],
    keywords: ["current title", "job title", "current position"],
    value: (p) => p.workExperience[0]?.title ?? "",
  },
  {
    selectors: [
      'input[name*="school" i]',
      'input[name*="university" i]',
      'input[name*="college" i]',
      'input[id*="school" i]',
    ],
    keywords: ["school", "university", "college", "institution"],
    value: (p) => p.education[0]?.school ?? "",
  },
  {
    selectors: [
      'input[name*="degree" i]',
      'input[id*="degree" i]',
    ],
    keywords: ["degree"],
    value: (p) => p.education[0]?.degree ?? "",
  },
  {
    selectors: [
      'input[name*="gpa" i]',
      'input[id*="gpa" i]',
    ],
    keywords: ["gpa", "grade point"],
    value: (p) => p.education[0]?.gpa ?? "",
  },
];

const TEXTAREA_MAPPINGS: { keywords: string[]; value: (p: UserProfile) => string }[] = [
  {
    keywords: ["summary", "about", "bio", "introduction", "tell us about yourself", "cover letter"],
    value: (p) => p.summary,
  },
];

function getFieldLabel(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): string {
  // Check for associated label
  if (el.id) {
    const label = document.querySelector(`label[for="${el.id}"]`);
    if (label) return label.textContent?.toLowerCase().trim() ?? "";
  }

  // Check for wrapping label
  const parent = el.closest("label");
  if (parent) return parent.textContent?.toLowerCase().trim() ?? "";

  // Check for aria-label
  if (el.getAttribute("aria-label")) return el.getAttribute("aria-label")!.toLowerCase();

  // Check for placeholder
  if (el.placeholder) return el.placeholder.toLowerCase();

  // Check for nearby text in parent
  const parentEl = el.parentElement;
  if (parentEl) {
    const texts = Array.from(parentEl.childNodes)
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent?.trim())
      .filter(Boolean);
    if (texts.length > 0) return texts.join(" ").toLowerCase();
  }

  return "";
}

function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const nativeInputValueSetter =
    Object.getOwnPropertyDescriptor(
      el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
      "value"
    )?.set;
  if (nativeInputValueSetter) {
    nativeInputValueSetter.call(el, value);
  } else {
    el.value = value;
  }
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.dispatchEvent(new Event("blur", { bubbles: true }));
}

function matchesByKeyword(label: string, keywords: string[]): boolean {
  return keywords.some((kw) => label.includes(kw));
}

function fillFields(profile: UserProfile): number {
  let filledCount = 0;

  // Fill input fields
  for (const mapping of FIELD_MAPPINGS) {
    const val = mapping.value(profile);
    if (!val) continue;

    let matched = false;

    // Try selectors first
    for (const selector of mapping.selectors) {
      try {
        const els = document.querySelectorAll<HTMLInputElement>(selector);
        for (const el of els) {
          if (el.value) continue; // Skip already filled
          if (el.offsetParent === null) continue; // Skip hidden
          setNativeValue(el, val);
          el.style.backgroundColor = "rgba(52, 211, 153, 0.08)";
          filledCount++;
          matched = true;
        }
      } catch {}
    }

    if (matched) continue;

    // Fallback: try keyword matching on all visible inputs
    const inputs = document.querySelectorAll<HTMLInputElement>(
      'input[type="text"], input[type="email"], input[type="tel"], input[type="url"], input:not([type])'
    );
    for (const input of inputs) {
      if (input.value) continue;
      if (input.offsetParent === null) continue;
      const label = getFieldLabel(input);
      if (matchesByKeyword(label, mapping.keywords)) {
        setNativeValue(input, val);
        input.style.backgroundColor = "rgba(52, 211, 153, 0.08)";
        filledCount++;
        break;
      }
    }
  }

  // Fill textareas
  const textareas = document.querySelectorAll<HTMLTextAreaElement>("textarea");
  for (const ta of textareas) {
    if (ta.value) continue;
    if (ta.offsetParent === null) continue;
    const label = getFieldLabel(ta);
    for (const mapping of TEXTAREA_MAPPINGS) {
      const val = mapping.value(profile);
      if (!val) continue;
      if (matchesByKeyword(label, mapping.keywords)) {
        setNativeValue(ta, val);
        ta.style.backgroundColor = "rgba(52, 211, 153, 0.08)";
        filledCount++;
        break;
      }
    }
  }

  return filledCount;
}

function isJobApplicationPage(): boolean {
  const url = window.location.href.toLowerCase();
  const pageText = document.body?.innerText?.toLowerCase() ?? "";

  const urlPatterns = [
    "workday.com",
    "lever.co",
    "greenhouse.io",
    "icims.com",
    "taleo",
    "bamboohr.com",
    "smartrecruiters.com",
    "jobvite.com",
    "myworkdayjobs.com",
    "jobs.lever.co",
    "boards.greenhouse.io",
    "/apply",
    "/careers",
    "/jobs/",
    "/application",
  ];

  const hasUrlMatch = urlPatterns.some((p) => url.includes(p));

  const textPatterns = [
    "apply for this job",
    "submit application",
    "job application",
    "apply now",
    "upload resume",
    "upload your resume",
    "cover letter",
  ];

  const hasFormInputs = document.querySelectorAll('form input, form textarea').length >= 3;
  const hasTextMatch = textPatterns.some((p) => pageText.includes(p));

  return hasUrlMatch || (hasTextMatch && hasFormInputs);
}

function createFloatingButton() {
  if (document.getElementById("tired-autofill-btn")) return;

  const btn = document.createElement("button");
  btn.id = "tired-autofill-btn";
  btn.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
    </svg>
    <span>Fill</span>
  `;

  Object.assign(btn.style, {
    position: "fixed",
    bottom: "20px",
    right: "20px",
    zIndex: "2147483647",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 16px",
    backgroundColor: "#18181b",
    color: "#fafafa",
    border: "1px solid #27272a",
    borderRadius: "9999px",
    fontSize: "13px",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    fontWeight: "500",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
    transition: "all 0.15s ease",
  });

  btn.onmouseenter = () => {
    btn.style.backgroundColor = "#27272a";
    btn.style.transform = "scale(1.05)";
  };
  btn.onmouseleave = () => {
    btn.style.backgroundColor = "#18181b";
    btn.style.transform = "scale(1)";
  };

  btn.onclick = async () => {
    const profile = await getProfileFromStorage();
    if (!profile || !profile.firstName) {
      showToast("Set up your profile in the tired extension first!", "warning");
      return;
    }
    const count = fillFields(profile);
    showToast(count > 0 ? `Filled ${count} field${count > 1 ? "s" : ""}` : "No empty fields found to fill", count > 0 ? "success" : "info");
  };

  document.body.appendChild(btn);
}

function showToast(message: string, type: "success" | "warning" | "info") {
  const existing = document.getElementById("tired-toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.id = "tired-toast";
  toast.textContent = message;

  const colors = {
    success: { bg: "#065f46", border: "#34d399" },
    warning: { bg: "#78350f", border: "#fbbf24" },
    info: { bg: "#1e1b4b", border: "#a78bfa" },
  };

  Object.assign(toast.style, {
    position: "fixed",
    bottom: "70px",
    right: "20px",
    zIndex: "2147483647",
    padding: "10px 16px",
    backgroundColor: colors[type].bg,
    color: "#fafafa",
    border: `1px solid ${colors[type].border}`,
    borderRadius: "8px",
    fontSize: "13px",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
    opacity: "0",
    transform: "translateY(10px)",
    transition: "all 0.2s ease",
  });

  document.body.appendChild(toast);
  requestAnimationFrame(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateY(0)";
  });

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
    setTimeout(() => toast.remove(), 200);
  }, 3000);
}

function getProfileFromStorage(): Promise<UserProfile | null> {
  return new Promise((resolve) => {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      chrome.storage.local.get("profile", (result) => {
        resolve(result.profile ?? null);
      });
    } else {
      resolve(null);
    }
  });
}

function getAutofillConfig(): Promise<{ enabled: boolean; showFloatingButton: boolean; autoDetect: boolean }> {
  return new Promise((resolve) => {
    const defaults = { enabled: true, showFloatingButton: true, autoDetect: true };
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      chrome.storage.local.get("autofillConfig", (result) => {
        resolve(result.autofillConfig ?? defaults);
      });
    } else {
      resolve(defaults);
    }
  });
}

// Listen for messages from popup/background
if (typeof chrome !== "undefined" && chrome.runtime?.onMessage) {
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === "TRIGGER_AUTOFILL") {
      getProfileFromStorage().then((profile) => {
        if (!profile || !profile.firstName) {
          showToast("Set up your profile in the tired extension first!", "warning");
          sendResponse({ filled: 0 });
          return;
        }
        const count = fillFields(profile);
        showToast(
          count > 0 ? `Filled ${count} field${count > 1 ? "s" : ""}` : "No empty fields found to fill",
          count > 0 ? "success" : "info"
        );
        sendResponse({ filled: count });
      });
      return true; // keep channel open for async response
    }

    if (message.type === "GET_PAGE_INFO") {
      sendResponse({
        title: document.title,
        url: window.location.href,
        isJobPage: isJobApplicationPage(),
      });
    }
  });
}

// Initialize on page load
async function init() {
  const config = await getAutofillConfig();
  if (!config.enabled) return;

  // Wait a bit for SPAs to render
  await new Promise((r) => setTimeout(r, 1500));

  if (config.autoDetect && config.showFloatingButton && isJobApplicationPage()) {
    createFloatingButton();
  }
}

init();
