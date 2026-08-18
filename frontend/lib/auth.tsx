"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";

// Centralize the API base so it's not hardcoded in multiple places.
// Set NEXT_PUBLIC_API_BASE_URL in your .env for production deploys.
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

const TOKEN_STORAGE_KEY = "auth_token";

export type Role = "admin" | "staff";

export type AuthUser = {
  id: number;
  full_name: string;
  email: string;
  role: Role;
  status: "active" | "inactive";
  created_at: string;
};

type LoginResult = { ok: true; user: AuthUser } | { ok: false; message: string };

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** Attach the bearer token to a fetch() call. Safe to spread even when token is null. */
export function authHeaders(token: string | null): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On first load, recover any existing session from localStorage and
  // confirm it's still valid (and not e.g. a deactivated account).
  useEffect(() => {
    const stored =
      typeof window !== "undefined"
        ? window.localStorage.getItem(TOKEN_STORAGE_KEY)
        : null;

    if (!stored) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
          headers: authHeaders(stored),
        });
        if (!res.ok) throw new Error("Session expired");
        const json = await res.json();
        if (cancelled) return;
        setToken(stored);
        setUser(json.data);
      } catch {
        if (!cancelled) {
          window.localStorage.removeItem(TOKEN_STORAGE_KEY);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<LoginResult> => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        return { ok: false, message: json.message ?? "Invalid email or password." };
      }

      const nextUser: AuthUser = json.data;
      const nextToken: string = json.token;

      if (nextUser.status === "inactive") {
        return { ok: false, message: "This account has been deactivated." };
      }

      window.localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
      setToken(nextToken);
      setUser(nextUser);
      return { ok: true, user: nextUser };
    } catch {
      return { ok: false, message: "Couldn't reach the server. Please try again." };
    }
  }, []);

  const logout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, isLoading, login, logout }),
    [user, token, isLoading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}

/**
 * Guards a page behind login + an allowed-roles list.
 * Redirects to /login (preserving the attempted URL) if not authenticated,
 * or to /unauthorized if logged in but the wrong role.
 */
export function useRequireRole(allowedRoles: Role[]) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      const next =
        typeof window !== "undefined"
          ? encodeURIComponent(window.location.pathname)
          : "";
      router.replace(`/login?next=${next}`);
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      router.replace("/unauthorized");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, user]);

  return { user, isLoading };
}

/** Where to send someone right after a successful login, based on their role. */
export function homeRouteForRole(role: Role) {
  return role === "admin" ? "/admin/users" : "/staff";
}
