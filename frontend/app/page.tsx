"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, homeRouteForRole } from "@/lib/auth";

export default function RootPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return; // wait for the session check in AuthProvider to finish

    if (!user) {
      router.replace("/login");
      return;
    }

    router.replace(homeRouteForRole(user.role));
  }, [isLoading, user, router]);

  // Brief blank screen while the redirect resolves — avoids a flash of
  // the wrong page before we know whether someone's logged in.
  return null;
}
