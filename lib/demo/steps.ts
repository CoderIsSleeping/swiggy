import { DEMO_EVENT_ID } from "@/lib/fest/demo";
import { DEMO_TREAT_ID } from "@/lib/treat/demo";
import { useFest } from "@/lib/store/fest";

/**
 * The guided demo: the pitch as a script. Each step opens a page, highlights one element
 * (`data-demo="<target>"`) and shows a caption the presenter can read out. `prepare` puts the
 * mock data into the state the step needs, so the demo works even if a step was skipped.
 */
export type DemoStep = {
  id: string;
  module: "Campus" | "Fest Desk" | "Treat Planner" | "Scene-to-Plate" | "Impact";
  path: string;
  title: string;
  caption: string;
  target?: string;
  prepare?: () => void;
};

const ORDERED_EVENT_ID = "dance-rehearsal-dinner";

const ensureTechnoFestPending = () => {
  const { events, submitForApproval, reopen } = useFest.getState();
  const event = events.find((entry) => entry.id === DEMO_EVENT_ID);
  if (!event) return;
  if (event.status === "rejected") reopen(DEMO_EVENT_ID);
  if (event.status === "draft" || event.status === "changes" || event.status === "rejected") {
    submitForApproval(DEMO_EVENT_ID);
  }
};

export const DEMO_STEPS: DemoStep[] = [
  {
    id: "campus",
    module: "Campus",
    path: "/",
    target: "modules",
    title: "One campus switch, three new ways to eat together",
    caption:
      "Students order in groups: fests, treats, binge nights. Campus mode adds three tools built for exactly that.",
  },
  {
    id: "pulse",
    module: "Campus",
    path: "/",
    target: "campus-pulse",
    title: "The campus feels alive",
    caption:
      "A live feed of what clubs and friends are ordering right now. Social proof that pulls students in (mock data).",
  },
  {
    id: "fest-plan",
    module: "Fest Desk",
    path: `/fest/${DEMO_EVENT_ID}`,
    target: "budget-meter",
    title: "Feed 240 people without blowing the budget",
    caption:
      "The coordinator sets a headcount and a budget. Fit my budget picks the menu, the meter shows spend live, GST included.",
  },
  {
    id: "fest-approve",
    module: "Fest Desk",
    path: `/fest/${DEMO_EVENT_ID}/approve`,
    target: "approver",
    prepare: ensureTechnoFestPending,
    title: "Faculty approves on their phone",
    caption:
      "No more email chains. The advisor sees the order, the budget and policy checks, then approves in one tap.",
  },
  {
    id: "fest-waves",
    module: "Fest Desk",
    path: `/fest/${ORDERED_EVENT_ID}`,
    target: "delivery-waves",
    title: "Food arrives in waves, still hot",
    caption:
      "Big orders are split across restaurants and delivery waves timed to the event, so nothing sits cold for an hour.",
  },
  {
    id: "fest-invoice",
    module: "Fest Desk",
    path: `/fest/${ORDERED_EVENT_ID}/invoice`,
    target: "invoice-total",
    title: "One GST invoice for the accounts office",
    caption:
      "Many restaurants, one invoice with CGST and SGST, ready to print or save as PDF for reimbursement.",
  },
  {
    id: "treat-rank",
    module: "Treat Planner",
    path: `/treat/${DEMO_TREAT_ID}`,
    target: "treat-matches",
    title: "Treats that fit the budget",
    caption:
      "₹400 a head for 18 friends. Dineout places are ranked by fit, rating and free tables, with off-peak deals shown.",
  },
  {
    id: "treat-vote",
    module: "Treat Planner",
    path: `/treat/${DEMO_TREAT_ID}`,
    target: "vote-panel",
    title: "Friends vote with a QR code",
    caption:
      "No more 200-message group chat. Share a link, everyone votes, the winner is clear. Try Simulate friends voting.",
  },
  {
    id: "treat-heatmap",
    module: "Treat Planner",
    path: `/treat/${DEMO_TREAT_ID}`,
    target: "heatmap",
    title: "Cheaper at 4 pm on a weekday",
    caption:
      "The heatmap shows price per head across the week. Students save, restaurants fill empty off-peak tables.",
  },
  {
    id: "treat-guest",
    module: "Treat Planner",
    path: `/treat/${DEMO_TREAT_ID}/vote`,
    title: "What a friend sees on their phone",
    caption: "The vote page opened from the QR code. No app install, no sign-up.",
  },
  {
    id: "scene",
    module: "Scene-to-Plate",
    path: "/scene?q=Squid%20Game%20marathon",
    target: "scene-plate",
    title: "Eat what you watch",
    caption:
      "Type a show or a mood. AI turns it into dishes nearby and an Instamart kit to cook it, both in one tap.",
  },
  {
    id: "impact",
    module: "Impact",
    path: "/impact",
    target: "impact-calculator",
    title: "Why it matters for Swiggy",
    caption:
      "Group orders are bigger, off-peak seats get filled and Instamart gets a new reason to open. Move the sliders.",
  },
];
