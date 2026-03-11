import { useState, useEffect } from "react";
import {
  Bookmark,
  ExternalLink,
  Trash2,
  ChevronDown,
  Plus,
  Search,
  Building2,
} from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Select } from "./ui/select";
import {
  type TrackedJob,
  getJobs,
  addJob,
  updateJob,
  deleteJob,
} from "@/lib/storage";

const STATUS_OPTIONS: TrackedJob["status"][] = [
  "saved",
  "applied",
  "interviewing",
  "offered",
  "rejected",
];

function StatusBadge({ status }: { status: TrackedJob["status"] }) {
  return <Badge variant={status}>{status}</Badge>;
}

function AddJobForm({ onAdd }: { onAdd: () => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", company: "", url: "", notes: "" });

  const handleAdd = async () => {
    if (!form.title.trim() || !form.company.trim()) return;
    await addJob({ ...form, status: "saved" });
    setForm({ title: "", company: "", url: "", notes: "" });
    setOpen(false);
    onAdd();
  };

  if (!open) {
    return (
      <Button variant="outline" size="sm" className="w-full" onClick={() => setOpen(true)}>
        <Plus className="h-3.5 w-3.5" /> Track a Job
      </Button>
    );
  }

  return (
    <div className="space-y-2 p-3 rounded-lg border border-border/60 bg-card">
      <Input placeholder="Job title *" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
      <Input placeholder="Company *" value={form.company} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} />
      <Input placeholder="URL" value={form.url} onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))} />
      <Textarea placeholder="Notes..." rows={2} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
      <div className="flex gap-2">
        <Button size="sm" className="flex-1" onClick={handleAdd}>
          <Bookmark className="h-3.5 w-3.5" /> Save
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

function JobCard({
  job,
  onUpdate,
  onDelete,
}: {
  job: TrackedJob;
  onUpdate: () => void;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [notes, setNotes] = useState(job.notes);

  const handleStatusChange = async (status: TrackedJob["status"]) => {
    await updateJob(job.id, { status });
    onUpdate();
  };

  const handleNotesBlur = async () => {
    if (notes !== job.notes) {
      await updateJob(job.id, { notes });
      onUpdate();
    }
  };

  const handleDelete = async () => {
    await deleteJob(job.id);
    onDelete();
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return "today";
    if (days === 1) return "yesterday";
    if (days < 30) return `${days}d ago`;
    return `${Math.floor(days / 30)}mo ago`;
  };

  return (
    <div className="rounded-lg border border-border/60 bg-card overflow-hidden">
      <button
        className="w-full px-3 py-2.5 flex items-start gap-3 text-left hover:bg-secondary/30 transition-colors cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <Building2 className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{job.title}</p>
          <p className="text-xs text-muted-foreground truncate">{job.company}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <StatusBadge status={job.status} />
          <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${expanded ? "rotate-180" : ""}`} />
        </div>
      </button>

      {expanded && (
        <div className="px-3 pb-3 space-y-2 border-t border-border/40">
          <div className="flex items-center gap-2 pt-2">
            <Select
              value={job.status}
              onChange={(e) => handleStatusChange(e.target.value as TrackedJob["status"])}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </Select>
          </div>

          <Textarea
            placeholder="Notes..."
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={handleNotesBlur}
          />

          <div className="flex items-center justify-between">
            <span className="text-[11px] text-muted-foreground">
              Added {timeAgo(job.dateAdded)}
            </span>
            <div className="flex gap-1">
              {job.url && (
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => window.open(job.url, "_blank")}>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              )}
              <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={handleDelete}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function JobTracker() {
  const [jobs, setJobs] = useState<TrackedJob[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const loadJobs = () => {
    getJobs().then(setJobs);
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const filtered = jobs.filter((j) => {
    const matchSearch =
      !search ||
      j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.company.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || j.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const counts = jobs.reduce(
    (acc, j) => {
      acc[j.status] = (acc[j.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div className="flex flex-col h-full">
      {/* Stats bar */}
      {jobs.length > 0 && (
        <div className="shrink-0 px-4 pt-3 pb-2">
          <div className="flex gap-3 text-xs text-muted-foreground">
            <span>{jobs.length} total</span>
            {counts.applied && <span className="text-emerald">{counts.applied} applied</span>}
            {counts.interviewing && <span className="text-amber">{counts.interviewing} interviewing</span>}
            {counts.offered && <span className="text-emerald">{counts.offered} offered</span>}
          </div>
        </div>
      )}

      {/* Search + Filter */}
      <div className="shrink-0 px-4 py-2 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search jobs..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          className="w-[110px]"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">All</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </Select>
      </div>

      {/* Job list */}
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-2">
        <AddJobForm onAdd={loadJobs} />

        {filtered.length === 0 && jobs.length > 0 && (
          <p className="text-center text-sm text-muted-foreground py-8">
            No jobs match your filter
          </p>
        )}

        {jobs.length === 0 && (
          <div className="text-center py-12">
            <Bookmark className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No tracked jobs yet</p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              Add jobs manually or use autofill on job pages
            </p>
          </div>
        )}

        {filtered.map((job) => (
          <JobCard key={job.id} job={job} onUpdate={loadJobs} onDelete={loadJobs} />
        ))}
      </div>
    </div>
  );
}
