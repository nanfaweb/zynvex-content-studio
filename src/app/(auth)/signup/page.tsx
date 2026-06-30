import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Create account" };

export default function SignupPage() {
  return (
    <>
      <h1 className="text-center font-display text-3xl font-semibold tracking-tight">Start writing</h1>
      <p className="mb-8 mt-2 text-center text-sm text-muted">Your own private studio: drafts, uploads and AI tools.</p>
      <Suspense>
        <AuthForm mode="signup" />
      </Suspense>
    </>
  );
}
