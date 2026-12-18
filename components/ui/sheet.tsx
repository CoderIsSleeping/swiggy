"use client";

import { Dialog } from "radix-ui";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useMediaQuery } from "@/lib/use-media-query";

type SheetProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
};

const SPRING = { type: "spring", stiffness: 380, damping: 36 } as const;

/** Side drawer on desktop, bottom sheet on mobile. Accessible via Radix Dialog. */
export const Sheet = ({
  isOpen,
  onOpenChange,
  title,
  description,
  children,
  footer,
}: SheetProps) => {
  const isDesktop = useMediaQuery("(min-width: 640px)");
  const hidden = isDesktop ? { x: "100%", y: 0 } : { x: 0, y: "100%" };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {isOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-50 bg-ink/50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.div
                className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-3xl bg-surface shadow-lift outline-none sm:inset-y-0 sm:right-0 sm:left-auto sm:max-h-none sm:w-[420px] sm:rounded-none sm:rounded-l-3xl"
                initial={hidden}
                animate={{ x: 0, y: 0 }}
                exit={hidden}
                transition={SPRING}
              >
                <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
                  <div>
                    <Dialog.Title className="text-xl font-extrabold">{title}</Dialog.Title>
                    {description && (
                      <Dialog.Description className="mt-0.5 text-sm text-ink-muted">
                        {description}
                      </Dialog.Description>
                    )}
                  </div>
                  <Dialog.Close
                    className="grid size-9 place-items-center rounded-full text-ink-muted hover:bg-surface-muted hover:text-ink"
                    aria-label="Close"
                  >
                    <X className="size-5" />
                  </Dialog.Close>
                </div>
                <div className="flex-1 overflow-y-auto px-6 py-4">{children}</div>
                {footer && <div className="border-t border-line px-6 py-4">{footer}</div>}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
};
