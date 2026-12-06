import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata = { title: "Reset password" };

export default async function ResetPasswordPage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="space-y-4 md:space-y-6">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-forest">PASSWORD RESET</p>
          <h1 className="mt-1 text-lg font-semibold text-gray-900 md:mt-2 md:text-3xl">Link expired</h1>
          <p className="mt-1 text-sm leading-snug text-muted-foreground md:mt-2 md:leading-relaxed">
            This reset link is invalid or has expired. Request a new one from the login page.
          </p>
        </div>
        <Link
          href="/forgot-password"
          className="flex h-12 items-center justify-center rounded-lg bg-forest text-base font-semibold text-white hover:bg-forest/90"
        >
          Request a new link
        </Link>
      </div>
    );
  }

  return <ResetPasswordForm />;
}
