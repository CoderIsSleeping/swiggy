import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = { title: "Treat Planner" };

export default function TreatPage() {
  return <ModulePlaceholder slug="treat" />;
}
