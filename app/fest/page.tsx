import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = { title: "Fest Desk" };

export default function FestPage() {
  return <ModulePlaceholder slug="fest" />;
}
