"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { actionError, actionSuccess, type ActionResult } from "@/lib/action-result";
import { normalizePhone } from "@/lib/auth/phone";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  assertActiveBuilding,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/features/auth/schemas";
import {
  createAuthUserForPhone,
  homePathForRole,
  signInWithPhonePassword,
} from "@/features/auth/session";
import { safeNextPath } from "@/lib/auth/next-path";
import { getSiteUrl } from "@/lib/env";

async function passwordResetRedirect(): Promise<string> {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host")?.split(",")[0]?.trim() || headerList.get("host");
  if (!host) {
    return `${getSiteUrl()}/auth/callback?next=/reset-password`;
  }
  const forwardedProto = headerList.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const proto =
    forwardedProto || (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  return `${proto}://${host}/auth/callback?next=/reset-password`;
}

async function requireActiveBuilding(buildingId: string) {
  const supabase = await createServerSupabaseClient();
  const { data: building } = await supabase
    .from("buildings")
    .select("id, is_active")
    .eq("id", buildingId)
    .maybeSingle();

  return assertActiveBuilding(building, buildingId);
}

function nextFromInput(input: unknown): string | null {
  if (!input || typeof input !== "object" || !("next" in input)) {
    return null;
  }
  const value = (input as { next?: unknown }).next;
  return typeof value === "string" ? safeNextPath(value) : null;
}

function redirectAfterAuth(role: string | null | undefined, next: string | null): never {
  if (next && role !== "admin") {
    redirect(next);
  }
  if (next && role === "admin" && next.startsWith("/admin")) {
    redirect(next);
  }
  redirect(homePathForRole(role));
}

export async function registerUser(input: unknown): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Check the registration form.");
  }

  const phone = normalizePhone(parsed.data.phone);
  const email = parsed.data.email;

  try {
    await requireActiveBuilding(parsed.data.buildingId);
  } catch {
    return actionError("We currently deliver only to selected buildings.");
  }

  const admin = createAdminSupabaseClient();
  const [{ data: existingPhone }, { data: existingEmail }] = await Promise.all([
    admin.from("profiles").select("id").eq("phone", phone).maybeSingle(),
    admin.from("profiles").select("id").eq("email", email).maybeSingle(),
  ]);
  if (existingPhone) {
    return actionError("This mobile number is already registered. Please log in.");
  }
  if (existingEmail) {
    return actionError("This email is already registered. Log in or use forgot password.");
  }

  try {
    const user = await createAuthUserForPhone(phone, parsed.data.password, email);
    const { error: profileError } = await admin.from("profiles").insert({
      id: user.id,
      full_name: parsed.data.fullName,
      phone,
      email,
      building_id: parsed.data.buildingId,
      role: "customer",
    });
    if (profileError) {
      await admin.auth.admin.deleteUser(user.id);
      return actionError("Could not create the profile. Please try again.");
    }
    await signInWithPhonePassword(phone, parsed.data.password);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("already registered")) {
      return actionError(message);
    }
    return actionError("Could not complete registration. Please try again.");
  }

  revalidatePath("/", "layout");
  redirectAfterAuth("customer", nextFromInput(input));
}

export async function loginUser(input: unknown): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Enter your mobile number and password.");
  }

  const phone = normalizePhone(parsed.data.phone);
  let profile;

  try {
    profile = await signInWithPhonePassword(phone, parsed.data.password);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not log you in. Please try again.";
    return actionError(message);
  }

  revalidatePath("/", "layout");
  redirectAfterAuth(profile.role, nextFromInput(input));
}

export async function requestPasswordReset(input: unknown): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Enter the email on your account.");
  }

  const supabase = await createServerSupabaseClient();
  const redirectTo = await passwordResetRedirect();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, { redirectTo });
  if (error) {
    return actionError("Could not send the reset email. Wait a minute and try again.");
  }

  return actionSuccess("If an account uses this email, we sent a link to choose a new password.");
}

export async function updatePassword(input: unknown): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Choose a password of at least 8 characters.");
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return actionError("This reset link is invalid or has expired. Request a new one.");
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return actionError("Could not update the password. Request a new link and try again.");
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  revalidatePath("/", "layout");
  redirect(homePathForRole(profile?.role));
}

export async function logoutUser(): Promise<ActionResult> {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    return actionError("Could not log you out. Please try again.");
  }
  revalidatePath("/", "layout");
  return actionSuccess("Logged out successfully");
}
