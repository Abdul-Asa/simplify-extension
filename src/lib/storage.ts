export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
  summary: string;
  workExperience: WorkExperience[];
  education: Education[];
  skills: string[];
}

export interface WorkExperience {
  id: string;
  company: string;
  title: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  gpa: string;
}

export interface TrackedJob {
  id: string;
  title: string;
  company: string;
  url: string;
  status: "saved" | "applied" | "interviewing" | "offered" | "rejected";
  notes: string;
  dateAdded: string;
  dateUpdated: string;
}

export const DEFAULT_PROFILE: UserProfile = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  website: "",
  summary: "",
  workExperience: [],
  education: [],
  skills: [],
};

function getStorage(): typeof chrome.storage.local | null {
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    return chrome.storage.local;
  }
  return null;
}

// Fallback to localStorage when chrome.storage is unavailable (dev mode)
function fallbackGet(key: string): Promise<Record<string, unknown>> {
  const val = localStorage.getItem(key);
  return Promise.resolve({ [key]: val ? JSON.parse(val) : undefined });
}

function fallbackSet(data: Record<string, unknown>): Promise<void> {
  for (const [k, v] of Object.entries(data)) {
    localStorage.setItem(k, JSON.stringify(v));
  }
  return Promise.resolve();
}

export async function getProfile(): Promise<UserProfile> {
  const storage = getStorage();
  if (storage) {
    const result = await storage.get("profile");
    return result.profile ?? { ...DEFAULT_PROFILE };
  }
  const result = await fallbackGet("profile");
  return (result.profile as UserProfile) ?? { ...DEFAULT_PROFILE };
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  const storage = getStorage();
  if (storage) {
    await storage.set({ profile });
  } else {
    await fallbackSet({ profile });
  }
}

export async function getJobs(): Promise<TrackedJob[]> {
  const storage = getStorage();
  if (storage) {
    const result = await storage.get("jobs");
    return result.jobs ?? [];
  }
  const result = await fallbackGet("jobs");
  return (result.jobs as TrackedJob[]) ?? [];
}

export async function saveJobs(jobs: TrackedJob[]): Promise<void> {
  const storage = getStorage();
  if (storage) {
    await storage.set({ jobs });
  } else {
    await fallbackSet({ jobs });
  }
}

export async function addJob(job: Omit<TrackedJob, "id" | "dateAdded" | "dateUpdated">): Promise<TrackedJob> {
  const jobs = await getJobs();
  const newJob: TrackedJob = {
    ...job,
    id: crypto.randomUUID(),
    dateAdded: new Date().toISOString(),
    dateUpdated: new Date().toISOString(),
  };
  jobs.unshift(newJob);
  await saveJobs(jobs);
  return newJob;
}

export async function updateJob(id: string, updates: Partial<TrackedJob>): Promise<void> {
  const jobs = await getJobs();
  const idx = jobs.findIndex((j) => j.id === id);
  if (idx !== -1) {
    jobs[idx] = { ...jobs[idx], ...updates, dateUpdated: new Date().toISOString() };
    await saveJobs(jobs);
  }
}

export async function deleteJob(id: string): Promise<void> {
  const jobs = await getJobs();
  await saveJobs(jobs.filter((j) => j.id !== id));
}
