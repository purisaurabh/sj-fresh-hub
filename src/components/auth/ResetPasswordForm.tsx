"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { updatePassword } from "@/features/auth/actions";
import { AuthFormStatus } from "@/components/auth/AuthFormStatus";
import { AuthPasswordField } from "@/components/auth/AuthPasswordField";
import { Button } from "@/components/ui/button";
import { withActionOverlay } from "@/lib/ui/action-overlay";

export function ResetPasswordForm() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(undefined);
    const result = await withActionOverlay(() => updatePassword({ password, confirmPassword }));
    setPending(false);
    if (!result.ok) {
      setError(result.error);
    }
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.16em] text-forest">NEW PASSWORD</p>
        <h1 className="mt-1 text-lg font-semibold text-gray-900 md:mt-2 md:text-3xl">Choose a new password</h1>
        <p className="mt-1 text-sm leading-snug text-muted-foreground md:mt-2 md:leading-relaxed">
          Use at least 8 characters. You will stay signed in after saving it.
        </p>
      </div>
      <AuthFormStatus error={error} />
      <form className="space-y-3.5 md:space-y-5" onSubmit={onSubmit}>
        <AuthPasswordField
          id="password"
          label="New password"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
        />
        <AuthPasswordField
          id="confirmPassword"
          label="Confirm password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={setConfirmPassword}
        />
        <Button className="h-12 w-full text-base font-semibold" disabled={pending} type="submit">
          {pending ? "Saving…" : "Save password"}
        </Button>
      </form>
      <p className="border-t border-border pt-4 text-center text-sm text-muted-foreground md:pt-5">
        <Link href="/forgot-password" className="font-semibold text-forest underline-offset-2 hover:underline">
          Request a new link
        </Link>
      </p>
    </div>
  );
}
