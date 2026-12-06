import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata = { title: "Forgot password" };

type ForgotPasswordPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function ForgotPasswordPage({ searchParams }: ForgotPasswordPageProps) {
  const { error } = await searchParams;
  const initialError =
    error === "expired" ? "That reset link is invalid or has expired. Request a new one." : undefined;

  return <ForgotPasswordForm initialError={initialError} />;
}
