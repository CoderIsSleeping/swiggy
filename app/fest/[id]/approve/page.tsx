import type { Metadata } from "next";
import { Suspense } from "react";
import { ApproverScreen } from "@/components/fest/approver-screen";
import { DEMO_EVENT_ID } from "@/lib/fest/demo";

export const metadata: Metadata = { title: "Approve fest order" };

export const generateStaticParams = () => [{ id: DEMO_EVENT_ID }];

export default function ApprovePage({ params }: PageProps<"/fest/[id]/approve">) {
  return (
    <Suspense>
      {params.then(({ id }) => (
        <ApproverScreen id={id} />
      ))}
    </Suspense>
  );
}
