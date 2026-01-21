"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { subscribeToAuthChanges, User } from "@/lib/firebase";

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((currentUser: User | null) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <div className="text-zinc-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50">
      <main className="text-center">
        <h1 className="mb-4 text-4xl font-bold text-zinc-900">
          LinkedIn Auth Demo
        </h1>
        <p className="mb-8 text-zinc-600">
          A simple Firebase + LinkedIn OpenID Connect authentication demo
        </p>

        {user ? (
          <div className="space-y-4">
            <p className="text-zinc-700">
              Welcome back, <span className="font-medium">{user.displayName}</span>!
            </p>
            <Link
              href="/dashboard"
              className="inline-block rounded-lg bg-[#0A66C2] px-6 py-3 font-medium text-white transition-colors hover:bg-[#004182]"
            >
              Go to Dashboard
            </Link>
          </div>
        ) : (
          <Link
            href="/login"
            className="inline-block rounded-lg bg-[#0A66C2] px-6 py-3 font-medium text-white transition-colors hover:bg-[#004182]"
          >
            Login with LinkedIn
          </Link>
        )}
      </main>
    </div>
  );
}
