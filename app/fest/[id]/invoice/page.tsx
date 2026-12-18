import type { Metadata } from "next";
import { Suspense } from "react";
import { Invoice } from "@/components/fest/invoice";
import { DEMO_EVENT_ID } from "@/lib/fest/demo";

export const metadata: Metadata = { title: "GST invoice" };

export const generateStaticParams = () => [{ id: DEMO_EVENT_ID }];

export default function InvoicePage({ params }: PageProps<"/fest/[id]/invoice">) {
  return (
    <Suspense>
      {params.then(({ id }) => (
        <Invoice id={id} />
      ))}
    </Suspense>
  );
}
