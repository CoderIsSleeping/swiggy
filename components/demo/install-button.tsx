"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";

/** Chrome's install event; not in the TypeScript DOM types yet. */
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/** Shows "Install app" only when the browser says the site can be installed. */
export const InstallButton = () => {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => setInstallEvent(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!installEvent) return null;

  return (
    <button
      type="button"
      onClick={async () => {
        await installEvent.prompt();
        await installEvent.userChoice;
        setInstallEvent(null);
      }}
      className="inline-flex h-12 items-center gap-2 rounded-xl bg-white/15 px-5 text-sm font-bold text-white ring-1 ring-white/40 transition-colors hover:bg-white/25"
    >
      <Download className="size-4" /> Install the app
    </button>
  );
};
