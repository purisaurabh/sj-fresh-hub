"use client";

import { useEffect, useRef, useState } from "react";
import { PartyPopper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { selectCartTotals, useCartHydrated, useCartStore } from "@/features/cart/store";
import { FREE_DELIVERY_MINIMUM } from "@/lib/constants";
import { formatInr } from "@/lib/money";

export function FreeDeliveryCelebration() {
  const items = useCartStore((state) => state.items);
  const hydrated = useCartHydrated();
  const previous = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const subtotal = selectCartTotals(items).subtotal;

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    if (previous.current !== null && previous.current < FREE_DELIVERY_MINIMUM && subtotal >= FREE_DELIVERY_MINIMUM) {
      setOpen(true);
    }
    previous.current = subtotal;
  }, [hydrated, subtotal]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-sm">
        <div className="flex flex-col items-center px-2 pt-4 pb-2 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-sunshine text-gray-900">
            <PartyPopper className="size-7" aria-hidden="true" />
          </span>
          <DialogTitle className="mt-4 text-xl font-semibold text-gray-900">You have free delivery</DialogTitle>
          <DialogDescription className="mt-2">
            Your cart is {formatInr(subtotal)}. Orders of {formatInr(FREE_DELIVERY_MINIMUM)} or more are delivered free.
          </DialogDescription>
          <Button
            type="button"
            className="mt-5 h-11 w-full bg-forest text-white hover:bg-forest/90"
            onClick={() => setOpen(false)}
          >
            Keep shopping
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
