import type { Metadata } from "next";
import { TreatHome } from "@/components/treat/treat-home";

export const metadata: Metadata = { title: "Treat Planner" };

export default function TreatPage() {
  return <TreatHome />;
}
