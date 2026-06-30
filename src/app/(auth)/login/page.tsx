import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="text-center font-display text-3xl font-semibold tracking-tight">Welcome back</h1>
      <p className="mb-8 mt-2 text-center text-sm text-muted">Sign in to your studio.</p>
      <Suspense>
        <AuthForm mode="login" />
      </Suspense>
    </>
  );
}
