import type { Metadata } from "next";
import { NewEventWizard } from "@/components/fest/new-event-wizard";

export const metadata: Metadata = { title: "Plan a fest order" };

export default function NewFestEventPage() {
  return <NewEventWizard />;
}
