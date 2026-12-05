"use client";

import { useEffect, useState } from "react";
import { Clock, ShoppingBag, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { acknowledgeShopHours, hasAcknowledgedShopHours } from "@/lib/ui/shop-hours";

export function FirstVisitPrompts() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!hasAcknowledgedShopHours()) {
      setOpen(true);
    }
  }, []);

  if (!open) {
    return null;
  }

  function close() {
    acknowledgeShopHours();
    setOpen(false);
  }

  return (
    <div
      className="fixed inset-0 z-200 flex items-end justify-center bg-black/50 p-4 pt-[max(1.5rem,env(safe-area-inset-top))] sm:items-center"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shop-hours-title"
        className="mb-[max(1rem,env(safe-area-inset-bottom))] w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-[0_24px_60px_rgba(15,61,46,0.28)] sm:mb-0"
      >
        <div className="relative overflow-hidden bg-gradient-to-br from-[#14611E] via-[#178a32] to-[#16A34A] px-6 pt-7 pb-10 text-white">
          <span className="absolute -top-10 -right-8 size-32 rounded-full bg-white/10" aria-hidden="true" />
          <span className="absolute -bottom-12 left-6 size-24 rounded-full bg-sunshine/25" aria-hidden="true" />
          <span className="relative flex size-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
            <Clock className="size-6" aria-hidden="true" />
          </span>
          <p className="relative mt-4 inline-flex rounded-full bg-sunshine px-3 py-1 text-xs font-semibold text-gray-900">
            Please note
          </p>
          <h2 id="shop-hours-title" className="relative mt-3 max-w-[16rem] text-2xl font-semibold leading-tight">
            Order and delivery hours
          </h2>
        </div>
        <div className="relative -mt-5 rounded-t-3xl bg-white px-5 pt-5 pb-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-mint px-3 py-3">
              <span className="flex size-8 items-center justify-center rounded-xl bg-white text-forest">
                <ShoppingBag className="size-4" aria-hidden="true" />
              </span>
              <p className="mt-3 text-[11px] font-semibold tracking-wide text-forest uppercase">Orders</p>
              <p className="mt-1 text-sm font-semibold leading-snug text-gray-900">9:00 AM – 12:00 PM</p>
            </div>
            <div className="rounded-2xl bg-sunshine/35 px-3 py-3">
              <span className="flex size-8 items-center justify-center rounded-xl bg-white text-forest">
                <Truck className="size-4" aria-hidden="true" />
              </span>
              <p className="mt-3 text-[11px] font-semibold tracking-wide text-forest uppercase">Delivery</p>
              <p className="mt-1 text-sm font-semibold leading-snug text-gray-900">3:00 PM – 6:00 PM</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Place your order in the morning. We deliver only in the afternoon window.
          </p>
          <Button type="button" className="mt-4 h-12 w-full bg-forest text-white hover:bg-forest/90" onClick={close}>
            Got it
          </Button>
        </div>
      </div>
    </div>
  );
}
