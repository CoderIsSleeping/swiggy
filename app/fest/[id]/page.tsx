import type { Metadata } from "next";
import { Suspense } from "react";
import { EventWorkspace } from "@/components/fest/event-workspace";
import { DEMO_EVENT_ID } from "@/lib/fest/demo";

export const metadata: Metadata = { title: "Fest Desk event" };

/** Events live in the browser, so only the demo event is known at build time. */
export const generateStaticParams = () => [{ id: DEMO_EVENT_ID }];

export default function FestEventPage({ params }: PageProps<"/fest/[id]">) {
  return (
    <Suspense>
      {params.then(({ id }) => (
        <EventWorkspace id={id} />
      ))}
    </Suspense>
  );
}
