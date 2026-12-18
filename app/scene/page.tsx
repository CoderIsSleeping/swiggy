import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = { title: "Scene-to-Plate" };

export default function ScenePage() {
  return <ModulePlaceholder slug="scene" />;
}
