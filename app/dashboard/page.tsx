"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { subscribeToAuthChanges, logOut, User } from "@/lib/firebase";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((currentUser: User | null) => {
      if (!currentUser) {
        router.push("/login");
      } else {
        setUser(currentUser);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    await logOut();
    router.push("/login");
  };

  const formatDate = (timestamp: string) => {
    return new Date(parseInt(timestamp)).toLocaleString();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <div className="text-zinc-600">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <h1 className="text-xl font-bold text-zinc-900">Dashboard</h1>
          <button
            onClick={handleLogout}
            className="rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-200"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <h2 className="mb-6 text-lg font-semibold text-zinc-900">
            Welcome! You're logged in 🎉
          </h2>

          <div className="space-y-6">
            <div className="flex items-center gap-4">
              {user.photoURL && (
                <img
                  src={user.photoURL}
                  alt="Profile"
                  className="h-20 w-20 rounded-full border-2 border-zinc-200"
                />
              )}
              <div>
                <p className="text-xl font-semibold text-zinc-900">
                  {user.displayName || "User"}
                </p>
                <p className="text-zinc-500">{user.email}</p>
                
              </div>
            </div>

            <div className="rounded-lg bg-zinc-50 p-4">
              <h3 className="mb-3 text-sm font-semibold text-zinc-800">
                Account Details
              </h3>
              <dl className="space-y-3 text-sm">
                <div className="flex flex-col sm:flex-row sm:gap-4">
                  <dt className="w-32 shrink-0 font-medium text-zinc-500">User ID</dt>
                  <dd className="font-mono text-xs text-zinc-700 break-all">{user.uid}</dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:gap-4">
                  <dt className="w-32 shrink-0 font-medium text-zinc-500">Email</dt>
                  <dd className="text-zinc-700">{user.email || "N/A"}</dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:gap-4">
                  <dt className="w-32 shrink-0 font-medium text-zinc-500">Display Name</dt>
                  <dd className="text-zinc-700">{user.displayName || "N/A"}</dd>
                </div>
               
                <div className="flex flex-col sm:flex-row sm:gap-4">
                  <dt className="w-32 shrink-0 font-medium text-zinc-500">Created At</dt>
                  <dd className="text-zinc-700">
                    {user.metadata.creationTime || "N/A"}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:gap-4">
                  <dt className="w-32 shrink-0 font-medium text-zinc-500">Last Login</dt>
                  <dd className="text-zinc-700">
                    {user.metadata.lastSignInTime || "N/A"}
                  </dd>
                </div>
              </dl>
            </div>

           
          </div>
        </div>
      </main>
    </div>
  );
}
