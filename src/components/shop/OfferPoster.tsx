import Link from "next/link";
import { Gift, X } from "lucide-react";
import type { HomeOffer } from "@/features/settings/offer";

export function OfferPoster({
  offer,
  onDismiss,
  preview = false,
}: {
  offer: Pick<HomeOffer, "eyebrow" | "title" | "highlight" | "message" | "buttonLabel" | "buttonHref">;
  onDismiss?: () => void;
  preview?: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-[28px] border-4 border-sunshine bg-[#fffdf6] shadow-[0_24px_70px_rgba(20,97,30,0.35)]">
      <span className="pointer-events-none absolute -top-6 right-10 size-16 rounded-full bg-sunshine/50" aria-hidden="true" />
      <span className="pointer-events-none absolute top-16 -left-6 size-14 rounded-full bg-mint" aria-hidden="true" />
      {onDismiss && !preview ? (
        <button
          type="button"
          onClick={onDismiss}
          className="absolute top-3 right-3 z-10 flex size-9 items-center justify-center rounded-full bg-white text-gray-700 shadow-sm ring-1 ring-black/5 hover:bg-mint"
          aria-label="Close offer"
        >
          <X className="size-4" />
        </button>
      ) : null}
      <div className="relative px-6 pt-6 pb-6">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-white uppercase">
          <Gift className="size-3.5" aria-hidden="true" />
          {offer.eyebrow}
        </p>
        <div className="mt-5 flex items-center gap-3">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-sunshine text-gray-900 shadow-[0_8px_0_#eab308]">
            <Gift className="size-7" aria-hidden="true" />
          </span>
          <p className="text-[1.7rem] leading-none font-bold tracking-tight text-gray-900">{offer.title}</p>
        </div>
        <div className="mt-5">
          <div className="rounded-2xl border-2 border-dashed border-forest/35 bg-white px-4 py-4 text-center">
            <p className="text-[11px] font-bold tracking-[0.18em] text-forest uppercase">Your offer</p>
            <p className="mt-1 text-lg font-bold text-gray-900">{offer.highlight}</p>
          </div>
        </div>
        <p className="mt-4 text-center text-sm leading-relaxed text-gray-600">{offer.message}</p>
        {preview ? (
          <span className="mt-5 flex h-12 items-center justify-center rounded-full bg-forest text-sm font-bold tracking-wide text-white">
            {offer.buttonLabel}
          </span>
        ) : (
          <Link
            href={offer.buttonHref || "/"}
            onClick={onDismiss}
            className="mt-5 flex h-12 items-center justify-center rounded-full bg-forest text-sm font-bold tracking-wide text-white shadow-[0_8px_0_#0f3d1e] hover:bg-forest/90"
          >
            {offer.buttonLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
