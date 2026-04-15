import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY = "posepal_user_v1";

export interface User {
  email: string;
  displayName: string;
  joinedAt: string;
}

interface AuthContextValue {
  user: User | null;
  isReady: boolean;
  login: (email: string, password: string, displayName?: string) => void;
  logout: () => void;
  updateProfile: (patch: Partial<Pick<User, "displayName">>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as User;
    if (!parsed?.email || !parsed?.displayName) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setUser(loadUser());
    setIsReady(true);
  }, []);

  const login = useCallback(
    (email: string, password: string, displayName?: string) => {
      const trimmed = email.trim().toLowerCase();
      if (!trimmed || !password) return;
      const name =
        (displayName?.trim() || trimmed.split("@")[0] || "Yogi").slice(0, 64);
      const next: User = {
        email: trimmed,
        displayName: name,
        joinedAt: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setUser(next);
    },
    []
  );

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<Pick<User, "displayName">>) => {
      setUser((prev) => {
        if (!prev) return prev;
        const next = {
          ...prev,
          ...patch,
          displayName: (patch.displayName ?? prev.displayName).trim() || prev.displayName,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const value = useMemo(
    () => ({ user, isReady, login, logout, updateProfile }),
    [user, isReady, login, logout, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
