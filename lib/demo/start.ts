import { useCampus } from "@/lib/store/campus";
import { useCart } from "@/lib/store/cart";
import { useDemo } from "@/lib/store/demo";
import { useFest } from "@/lib/store/fest";
import { useTreats } from "@/lib/store/treat";

/** Starts the guided demo from a clean slate: fresh mock data, empty cart, campus mode on. */
export const startDemo = () => {
  useFest.getState().resetDemo();
  useTreats.getState().resetDemo();
  useCart.getState().clear();
  useCart.getState().setOpen(false);
  if (!useCampus.getState().isCampusMode) useCampus.getState().toggleCampusMode();
  useDemo.getState().start();
};
