import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { OfferForm } from "@/components/admin/OfferForm";
import { getAdminSettings } from "@/features/admin/queries";
import { DEFAULT_HOME_OFFER } from "@/features/settings/offer";

export const metadata = { title: "Offers" };

export default async function AdminOffersPage() {
  const settings = await getAdminSettings();

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Home offer"
        description="Turn on a popup for the shop home page and edit the words customers see."
      />
      <OfferForm
        offer={{
          enabled: settings?.offer_enabled ?? DEFAULT_HOME_OFFER.enabled,
          eyebrow: settings?.offer_eyebrow ?? DEFAULT_HOME_OFFER.eyebrow,
          title: settings?.offer_title ?? DEFAULT_HOME_OFFER.title,
          highlight: settings?.offer_highlight ?? DEFAULT_HOME_OFFER.highlight,
          message: settings?.offer_message ?? DEFAULT_HOME_OFFER.message,
          buttonLabel: settings?.offer_button_label ?? DEFAULT_HOME_OFFER.buttonLabel,
          buttonHref: settings?.offer_button_href ?? DEFAULT_HOME_OFFER.buttonHref,
          updatedAt: settings?.updated_at ?? "",
        }}
      />
    </div>
  );
}
