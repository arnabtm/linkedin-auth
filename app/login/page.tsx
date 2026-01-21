"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { subscribeToAuthChanges, User } from "@/lib/firebase";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    // Check for error from OAuth callback
    const errorParam = searchParams.get("error");
    if (errorParam) {
      setError(getErrorMessage(errorParam));
    }

    const unsubscribe = subscribeToAuthChanges((user: User | null) => {
      if (user) {
        router.push("/dashboard");
      }
      setCheckingAuth(false);
    });

    return () => unsubscribe();
  }, [router, searchParams]);

  const getErrorMessage = (error: string): string => {
    console.log("error", error);
    switch (error) {
      case "access_denied":
        return "You denied access to your LinkedIn account.";
      case "token_exchange_failed":
        return "Failed to authenticate with LinkedIn. Please try again. 2";
      case "user_info_failed":
        return "Failed to get your profile information.";
      case "auth_failed":
        return "Authentication failed. Please try again.";
      default:
        return "An error occurred. Please try again.";
    }
  };

  const handleLinkedInLogin = () => {
    // Redirect to our API route which handles LinkedIn OAuth
    window.location.href = "/api/auth/linkedin";
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <div className="text-zinc-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="mb-2 text-center text-2xl font-bold text-zinc-900">
          Welcome Back
        </h1>
        <p className="mb-8 text-center text-zinc-500">
          Sign in to continue to your dashboard
        </p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <button
          onClick={handleLinkedInLogin}
          className="flex w-full items-center justify-center gap-3 rounded-lg bg-[#0A66C2] px-4 py-3 font-medium text-white transition-colors hover:bg-[#004182]"
        >
          <svg
            className="h-5 w-5"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
          </svg>
          Continue with LinkedIn
        </button>

        <p className="mt-6 text-center text-xs text-zinc-400">
          By continuing, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}
