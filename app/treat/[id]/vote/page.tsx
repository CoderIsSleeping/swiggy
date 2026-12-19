import type { Metadata } from "next";
import { Suspense } from "react";
import { VoteScreen } from "@/components/treat/vote-screen";
import { DEMO_TREAT_ID } from "@/lib/treat/demo";

export const metadata: Metadata = { title: "Vote for the treat" };

export const generateStaticParams = () => [{ id: DEMO_TREAT_ID }];

export default function TreatVotePage({ params }: PageProps<"/treat/[id]/vote">) {
  return (
    <Suspense>
      {params.then(({ id }) => (
        <VoteScreen id={id} />
      ))}
    </Suspense>
  );
}
