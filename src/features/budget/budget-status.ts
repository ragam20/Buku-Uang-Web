import type { ListedBudget } from "@/types/response";

export const financialStatuses = {
  on_track: { label: "On track", badge: "bg-success/10 text-success", progress: "[&_[data-slot=progress-indicator]]:bg-success" },
  warning: { label: "Near limit", badge: "bg-secondary/35 text-ink", progress: "[&_[data-slot=progress-indicator]]:bg-secondary" },
  reached: { label: "Limit reached", badge: "bg-warning/10 text-warning", progress: "[&_[data-slot=progress-indicator]]:bg-warning" },
  over_budget: { label: "Over budget", badge: "bg-destructive/10 text-destructive", progress: "[&_[data-slot=progress-indicator]]:bg-destructive" },
} satisfies Record<ListedBudget["financialStatus"], { label: string; badge: string; progress: string }>;

export const lifecycleStatuses = {
  upcoming: { label: "Upcoming", badge: "bg-info/10 text-info" },
  active: { label: "Active", badge: "bg-success/10 text-success" },
  completed: { label: "Completed", badge: "bg-ink/10 text-ink" },
} satisfies Record<ListedBudget["status"], { label: string; badge: string }>;
