"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { requestPasswordReset } from "@/features/auth/actions";
import { authInputClassName } from "@/components/auth/auth-field";
import { AuthFormStatus } from "@/components/auth/AuthFormStatus";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { withActionOverlay } from "@/lib/ui/action-overlay";

export function ForgotPasswordForm({ initialError }: { initialError?: string }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState(initialError);
  const [message, setMessage] = useState<string>();
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(undefined);
    setMessage(undefined);
    const result = await withActionOverlay(() => requestPasswordReset({ email }));
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage(result.message);
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.16em] text-forest">PASSWORD RESET</p>
        <h1 className="mt-1 text-lg font-semibold text-gray-900 md:mt-2 md:text-3xl">Forgot password</h1>
        <p className="mt-1 text-sm leading-snug text-muted-foreground md:mt-2 md:leading-relaxed">
          Enter the email on your account. We will send a link to choose a new password.
        </p>
      </div>
      <AuthFormStatus error={error} message={message} />
      <form className="space-y-3.5 md:space-y-5" onSubmit={onSubmit}>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            className={authInputClassName}
            placeholder="you@email.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <Button className="h-12 w-full text-base font-semibold" disabled={pending} type="submit">
          {pending ? "Sending…" : "Send reset link"}
        </Button>
      </form>
      <p className="border-t border-border pt-4 text-center text-sm text-muted-foreground md:pt-5">
        <Link href="/login" className="font-semibold text-forest underline-offset-2 hover:underline">
          Back to log in
        </Link>
      </p>
    </div>
  );
}
