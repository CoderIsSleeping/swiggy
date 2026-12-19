import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { optimizeMenu } from "@/lib/fest/budget-optimizer";
import type { ApprovalEntry, FestEvent, OrderLine } from "@/lib/fest/types";

import { DEMO_EVENT_ID } from "@/lib/fest/demo";

export { DEMO_EVENT_ID };

const COORDINATOR = "Aarav Mehta";
const APPROVER = "Dr. Meera Iyer";

const isoAt = (date: string, time: string) => new Date(`${date}T${time}:00`).toISOString();

const createSeedEvents = (): FestEvent[] => {
  const technoFest = { headcount: 240, budget: 60000, vegShare: 0.6 };
  const danceNight = { headcount: 80, budget: 16000, vegShare: 1 };
  return [
    {
      id: DEMO_EVENT_ID,
      club: "Robotics Club",
      name: "TechnoFest 2026, Day 1 Lunch",
      coordinator: COORDINATOR,
      approver: APPROVER,
      date: "2026-12-22",
      serveTime: "13:00",
      venueId: "v-main-audi",
      ...technoFest,
      lines: optimizeMenu(technoFest).lines,
      status: "draft",
      history: [
        {
          action: "created",
          by: COORDINATOR,
          role: "Coordinator",
          at: isoAt("2026-12-15", "10:30"),
        },
      ],
      createdAt: isoAt("2026-12-15", "10:30"),
    },
    {
      id: "dance-rehearsal-dinner",
      club: "Dance Society",
      name: "Annual Show Rehearsal Dinner",
      coordinator: "Riya Sharma",
      approver: APPROVER,
      date: "2026-12-12",
      serveTime: "20:30",
      venueId: "v-open-air",
      ...danceNight,
      lines: optimizeMenu(danceNight).lines,
      status: "ordered",
      history: [
        {
          action: "created",
          by: "Riya Sharma",
          role: "Coordinator",
          at: isoAt("2026-12-08", "18:00"),
        },
        {
          action: "submitted",
          by: "Riya Sharma",
          role: "Coordinator",
          at: isoAt("2026-12-08", "18:12"),
        },
        {
          action: "approved",
          by: APPROVER,
          role: "Faculty Advisor",
          note: "Approved. Keep receipts for the club audit.",
          at: isoAt("2026-12-09", "09:40"),
        },
        {
          action: "ordered",
          by: "Riya Sharma",
          role: "Coordinator",
          at: isoAt("2026-12-09", "10:05"),
        },
      ],
      createdAt: isoAt("2026-12-08", "18:00"),
    },
  ];
};

export type NewEventInput = Pick<
  FestEvent,
  "club" | "name" | "date" | "serveTime" | "venueId" | "headcount" | "budget" | "vegShare"
> & {
  /** The menu the coordinator picked; Fit my budget builds one when left out. */
  lines?: OrderLine[];
};

type FestState = {
  events: FestEvent[];
  createEvent: (input: NewEventInput) => string;
  setLines: (id: string, lines: OrderLine[]) => void;
  submitForApproval: (id: string) => void;
  approve: (id: string, note?: string) => void;
  requestChanges: (id: string, note: string) => void;
  reject: (id: string, note: string) => void;
  placeOrder: (id: string) => void;
  /** Turn a rejected plan back into an editable draft. */
  reopen: (id: string) => void;
  resetDemo: () => void;
};

const now = () => new Date().toISOString();

const makeId = (name: string) =>
  `${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32)}-${Date.now().toString(36)}`;

export const useFest = create<FestState>()(
  persist(
    (set) => {
      const updateEvent = (
        id: string,
        update: (event: FestEvent) => Partial<FestEvent>,
        entry?: Omit<ApprovalEntry, "at">,
      ) =>
        set(({ events }) => ({
          events: events.map((event) =>
            event.id === id
              ? {
                  ...event,
                  ...update(event),
                  history: entry ? [...event.history, { ...entry, at: now() }] : event.history,
                }
              : event,
          ),
        }));

      return {
        events: createSeedEvents(),

        createEvent: ({ lines, ...input }) => {
          const id = makeId(input.name);
          const event: FestEvent = {
            ...input,
            id,
            coordinator: COORDINATOR,
            approver: APPROVER,
            lines: lines ?? optimizeMenu(input).lines,
            status: "draft",
            history: [{ action: "created", by: COORDINATOR, role: "Coordinator", at: now() }],
            createdAt: now(),
          };
          set(({ events }) => ({ events: [event, ...events] }));
          return id;
        },

        setLines: (id, lines) => updateEvent(id, () => ({ lines })),

        submitForApproval: (id) =>
          updateEvent(id, () => ({ status: "pending" }), {
            action: "submitted",
            by: COORDINATOR,
            role: "Coordinator",
          }),

        approve: (id, note) =>
          updateEvent(id, () => ({ status: "approved" }), {
            action: "approved",
            by: APPROVER,
            role: "Faculty Advisor",
            note,
          }),

        requestChanges: (id, note) =>
          updateEvent(id, () => ({ status: "changes" }), {
            action: "changes",
            by: APPROVER,
            role: "Faculty Advisor",
            note,
          }),

        reject: (id, note) =>
          updateEvent(id, () => ({ status: "rejected" }), {
            action: "rejected",
            by: APPROVER,
            role: "Faculty Advisor",
            note,
          }),

        placeOrder: (id) =>
          updateEvent(id, () => ({ status: "ordered" }), {
            action: "ordered",
            by: COORDINATOR,
            role: "Coordinator",
          }),

        reopen: (id) => updateEvent(id, () => ({ status: "draft" })),

        resetDemo: () => set({ events: createSeedEvents() }),
      };
    },
    {
      name: "swiggy-campus-fest",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      version: 1,
    },
  ),
);
