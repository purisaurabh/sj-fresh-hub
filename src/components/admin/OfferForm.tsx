"use client";

import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import type { z } from "zod";
import { OfferPoster } from "@/components/shop/OfferPoster";
import { AuthFormStatus } from "@/components/auth/AuthFormStatus";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveHomeOffer } from "@/features/admin/actions";
import { offerSchema, type OfferInput } from "@/features/admin/schemas";
import type { HomeOffer } from "@/features/settings/offer";
import { withActionOverlay } from "@/lib/ui/action-overlay";

type OfferFormValues = z.input<typeof offerSchema>;

export function OfferForm({ offer }: { offer: HomeOffer }) {
  const [error, setError] = useState<string>();
  const form = useForm<OfferFormValues, unknown, OfferInput>({
    resolver: zodResolver(offerSchema),
    defaultValues: {
      enabled: offer.enabled,
      eyebrow: offer.eyebrow,
      title: offer.title,
      highlight: offer.highlight,
      message: offer.message,
      buttonLabel: offer.buttonLabel,
      buttonHref: offer.buttonHref,
    },
  });
  const preview = form.watch();

  async function onSubmit(values: OfferInput) {
    setError(undefined);
    const result = await withActionOverlay(() => saveHomeOffer(values));
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success(result.message);
  }

  return (
    <form className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]" onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5">
        <AuthFormStatus error={error} />
        <label className="flex items-start gap-3 rounded-xl bg-mint/60 px-3 py-3">
          <input type="checkbox" className="mt-1 size-4 accent-[#14611E]" {...form.register("enabled")} />
          <span>
            <span className="block text-sm font-semibold text-gray-900">Show on the home page</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              Turn this off to hide the popup. Customers see it once each visit while it is on.
            </span>
          </span>
        </label>
        <Field label="Label" id="offer-eyebrow" error={form.formState.errors.eyebrow?.message}>
          <Input id="offer-eyebrow" className="h-11 text-base" {...form.register("eyebrow")} />
        </Field>
        <Field label="Title" id="offer-title" error={form.formState.errors.title?.message}>
          <Input id="offer-title" className="h-11 text-base" {...form.register("title")} />
        </Field>
        <Field label="Highlight" id="offer-highlight" error={form.formState.errors.highlight?.message}>
          <Input id="offer-highlight" className="h-11 text-base" {...form.register("highlight")} />
        </Field>
        <Field label="Message" id="offer-message" error={form.formState.errors.message?.message}>
          <textarea
            id="offer-message"
            className="min-h-24 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            {...form.register("message")}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Button label" id="offer-button" error={form.formState.errors.buttonLabel?.message}>
            <Input id="offer-button" className="h-11 text-base" {...form.register("buttonLabel")} />
          </Field>
          <Field label="Button link" id="offer-href" hint="A page on this site, such as / or /cart." error={form.formState.errors.buttonHref?.message}>
            <Input id="offer-href" className="h-11 text-base" {...form.register("buttonHref")} />
          </Field>
        </div>
        <Button type="submit" className="h-11 bg-forest text-white hover:bg-forest/90" disabled={form.formState.isSubmitting}>
          Save offer
        </Button>
      </div>
      <aside className="lg:sticky lg:top-4">
        <p className="mb-2 text-xs font-medium text-muted-foreground">Preview</p>
        <OfferPoster
          preview
          offer={{
            eyebrow: preview.eyebrow || "Label",
            title: preview.title || "Title",
            highlight: preview.highlight || "Highlight",
            message: preview.message || "Your offer message appears here.",
            buttonLabel: preview.buttonLabel || "Button",
            buttonHref: preview.buttonHref || "/",
          }}
        />
        <p className="mt-3 text-center text-xs text-muted-foreground">
          {preview.enabled ? "This popup will show on the home page." : "Hidden until you turn the offer on."}
        </p>
      </aside>
    </form>
  );
}

function Field({
  label,
  id,
  hint,
  error,
  children,
}: {
  label: string;
  id: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
