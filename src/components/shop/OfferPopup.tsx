"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { OfferPoster } from "@/components/shop/OfferPoster";
import type { HomeOffer } from "@/features/settings/offer";
import { SHOP_HOURS_DONE_EVENT } from "@/lib/constants";
import { hasAcknowledgedShopHours } from "@/lib/ui/shop-hours";

function seenKey(offer: HomeOffer) {
  return `sj-fresh-hub-offer-v3:${offer.updatedAt}:${offer.title}`;
}

function alreadySeen(offer: HomeOffer) {
  try {
    return window.sessionStorage.getItem(seenKey(offer)) === "1";
  } catch {
    return false;
  }
}

export function OfferPopup({ offer }: { offer: HomeOffer }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!offer.enabled) {
      return;
    }

    let timer = 0;
    function openWhenReady() {
      window.clearTimeout(timer);
      if (!hasAcknowledgedShopHours() || alreadySeen(offer)) {
        return;
      }
      timer = window.setTimeout(() => setOpen(true), 350);
    }

    openWhenReady();
    window.addEventListener(SHOP_HOURS_DONE_EVENT, openWhenReady);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(SHOP_HOURS_DONE_EVENT, openWhenReady);
    };
  }, [offer]);

  function dismiss() {
    try {
      window.sessionStorage.setItem(seenKey(offer), "1");
    } catch {
      // Closing still works if storage is unavailable.
    }
    setOpen(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          dismiss();
        }
      }}
    >
      <DialogContent
        className="z-[220] border-0 bg-transparent p-0 shadow-none ring-0 sm:max-w-md"
        showCloseButton={false}
        overlayClassName="z-[220] bg-black/45"
      >
        <DialogTitle className="sr-only">{offer.title}</DialogTitle>
        <DialogDescription className="sr-only">{offer.message}</DialogDescription>
        <OfferPoster offer={offer} onDismiss={dismiss} />
      </DialogContent>
    </Dialog>
  );
}
