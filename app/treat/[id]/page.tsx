import type { Metadata } from "next";
import { Suspense } from "react";
import { TreatWorkspace } from "@/components/treat/treat-workspace";
import { DEMO_TREAT_ID } from "@/lib/treat/demo";

export const metadata: Metadata = { title: "Treat" };

/** Treats live in the browser, so only the demo treat is known at build time. */
export const generateStaticParams = () => [{ id: DEMO_TREAT_ID }];

export default function TreatDetailPage({ params }: PageProps<"/treat/[id]">) {
  return (
    <Suspense>
      {params.then(({ id }) => (
        <TreatWorkspace id={id} />
      ))}
    </Suspense>
  );
}
