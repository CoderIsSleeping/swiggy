import type { Metadata } from "next";
import { Suspense } from "react";
import { SceneSearch } from "@/components/scene/scene-search";

export const metadata: Metadata = { title: "Scene-to-Plate" };

/** The search reads ?q= from the URL, so it renders inside Suspense. */
export default function ScenePage() {
  return (
    <Suspense>
      <SceneSearch />
    </Suspense>
  );
}
