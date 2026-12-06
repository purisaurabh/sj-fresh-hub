"use server";

import { revalidatePath } from "next/cache";
import { actionError, actionSuccess, type ActionResult } from "@/lib/action-result";
import { assertActiveBuilding, profileUpdateSchema } from "@/features/auth/schemas";
import { requireCustomer } from "@/features/auth/session";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function updateProfile(input: unknown): Promise<ActionResult> {
  const parsed = profileUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Check the profile form.");
  }

  const { user, supabase } = await requireCustomer();
  const { data: building } = await supabase
    .from("buildings")
    .select("id, is_active")
    .eq("id", parsed.data.buildingId)
    .maybeSingle();

  try {
    assertActiveBuilding(building, parsed.data.buildingId);
  } catch {
    return actionError("We currently deliver only to selected buildings.");
  }

  const admin = createAdminSupabaseClient();
  const { data: emailOwner } = await admin
    .from("profiles")
    .select("id")
    .eq("email", parsed.data.email)
    .neq("id", user.id)
    .maybeSingle();
  if (emailOwner) {
    return actionError("This email is already used on another account.");
  }

  const { error: authError } = await admin.auth.admin.updateUserById(user.id, {
    email: parsed.data.email,
    email_confirm: true,
  });
  if (authError) {
    const message = /already|registered|exists/i.test(authError.message)
      ? "This email is already used on another account."
      : "Could not save that email. Try a different address.";
    return actionError(message);
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      email: parsed.data.email,
      building_id: parsed.data.buildingId,
    })
    .eq("id", user.id);

  if (error) {
    return actionError("Could not update your profile.");
  }

  revalidatePath("/profile");
  revalidatePath("/", "layout");
  return actionSuccess("Profile updated.");
}
