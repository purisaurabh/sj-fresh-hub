import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { fallbackSettings, type PublicSettings } from "@/features/products/queries";
import { DEFAULT_HOME_OFFER, type HomeOffer } from "@/features/settings/offer";

export async function getPublicSettings(): Promise<PublicSettings> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return fallbackSettings;
  }

  const { data } = await supabase
    .from("settings")
    .select(
      "shop_name, shop_phone, announcement_text, delivery_area_text, is_open, delivery_fee, minimum_order, low_stock_threshold",
    )
    .eq("id", 1)
    .maybeSingle();

  return data ?? fallbackSettings;
}

export async function getHomeOffer(): Promise<HomeOffer | null> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("settings")
    .select(
      "offer_enabled, offer_eyebrow, offer_title, offer_highlight, offer_message, offer_button_label, offer_button_href, updated_at",
    )
    .eq("id", 1)
    .maybeSingle();

  if (error || !data?.offer_enabled) {
    return null;
  }

  return {
    enabled: true,
    eyebrow: data.offer_eyebrow || DEFAULT_HOME_OFFER.eyebrow,
    title: data.offer_title || DEFAULT_HOME_OFFER.title,
    highlight: data.offer_highlight || DEFAULT_HOME_OFFER.highlight,
    message: data.offer_message || DEFAULT_HOME_OFFER.message,
    buttonLabel: data.offer_button_label || DEFAULT_HOME_OFFER.buttonLabel,
    buttonHref: data.offer_button_href || DEFAULT_HOME_OFFER.buttonHref,
    updatedAt: data.updated_at,
  };
}
