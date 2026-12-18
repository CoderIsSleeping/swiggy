import type { Metadata } from "next";
import { FestHome } from "@/components/fest/fest-home";

export const metadata: Metadata = { title: "Fest Desk" };

export default function FestPage() {
  return <FestHome />;
}
