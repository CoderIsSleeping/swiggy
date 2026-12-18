export type FestStatus = "draft" | "pending" | "changes" | "approved" | "rejected" | "ordered";

export type OrderLine = {
  menuItemId: string;
  quantity: number;
};

export type ApprovalAction =
  "created" | "submitted" | "approved" | "rejected" | "changes" | "ordered";

export type ApprovalEntry = {
  action: ApprovalAction;
  by: string;
  role: "Coordinator" | "Faculty Advisor";
  note?: string;
  at: string;
};

export type FestEvent = {
  id: string;
  club: string;
  name: string;
  coordinator: string;
  approver: string;
  date: string;
  /** Time the food should be served, "HH:MM" 24-hour. */
  serveTime: string;
  venueId: string;
  headcount: number;
  budget: number;
  /** Share of guests who need veg food, 0 to 1. */
  vegShare: number;
  lines: OrderLine[];
  status: FestStatus;
  history: ApprovalEntry[];
  createdAt: string;
};
