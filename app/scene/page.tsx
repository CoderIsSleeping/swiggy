import type { Metadata } from "next";
import { SceneSearch } from "@/components/scene/scene-search";

export const metadata: Metadata = { title: "Scene-to-Plate" };

export default function ScenePage() {
  return <SceneSearch />;
}
