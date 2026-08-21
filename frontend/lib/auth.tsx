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

const TOKEN_STORAGE_KEY = "auth_token";
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000";

export function authHeaders(token: string | null): HeadersInit {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export type Role = "admin" | "staff";

export type AuthUser = {
  id: number;
  full_name: string;
  email: string;
  role: Role;
  status: "active" | "inactive";
  created_at: string;
};

type LoginResult =
  | { ok: true; user: AuthUser }
  | { ok: false; message: string };

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  login: (role: Role, email: string, password: string) => Promise<LoginResult>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * ---------------------------------------------------------------------------
 * Mock user store — swap this section out for real fetch() calls later.
 * The rest of the file (context, storage, guards) doesn't need to change.
 * ---------------------------------------------------------------------------
 */
const MOCK_USERS: Array<AuthUser & { password: string }> = [
  {
    id: 1,
    full_name: "Admin User",
    email: "admin@company.com",
    password: "admin123",
    role: "admin",
    status: "active",
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    full_name: "Staff User",
    email: "staff@company.com",
    password: "staff123",
    role: "staff",
    status: "active",
    created_at: new Date().toISOString(),
  },
];

function fakeToken(userId: number) {
  return `mock-token-${userId}-${Date.now()}`;
}

function findUserByToken(token: string): AuthUser | null {
  const match = token.match(/^mock-token-(\d+)-/);
  if (!match) return null;
  const id = Number(match[1]);
  const found = MOCK_USERS.find((u) => u.id === id);
  if (!found) return null;
  const { password: _password, ...user } = found;
  return user;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On first load, recover any existing session from localStorage.
  useEffect(() => {
    const stored =
      typeof window !== "undefined"
        ? window.localStorage.getItem(TOKEN_STORAGE_KEY)
        : null;

    if (!stored) {
      setIsLoading(false);
      return;
    }

    const restoredUser = findUserByToken(stored);
    if (restoredUser && restoredUser.status === "active") {
      setToken(stored);
      setUser(restoredUser);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<LoginResult> => {
      // Simulated latency so the "Signing in..." state is visible.
      await new Promise((r) => setTimeout(r, 300));

      const match = MOCK_USERS.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase()
      );

      if (!match || match.password !== password) {
        return { ok: false, message: "Invalid email or password." };
      }

      if (match.status === "inactive") {
        return { ok: false, message: "This account has been deactivated." };
      }

      const { password: _password, ...nextUser } = match;
      const nextToken = fakeToken(match.id);

      window.localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
      setToken(nextToken);
      setUser(nextUser);
      return { ok: true, user: nextUser };
    },
    []
  );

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
