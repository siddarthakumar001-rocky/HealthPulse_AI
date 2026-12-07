import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/services/api";
import { AntiGravityLoading } from "@/components/AntiGravityLoading";

const USER_CACHE_KEY = "hp_cached_user";

function readCachedUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCachedUser(userData: User | null) {
  try {
    if (userData) localStorage.setItem(USER_CACHE_KEY, JSON.stringify(userData));
    else localStorage.removeItem(USER_CACHE_KEY);
  } catch {}
}

export interface User {
  id: string;
  email: string;
  role: string;
  avatar?: string;
  name?: string;
  user_metadata?: {
    name?: string;
    avatar?: string;
    phone?: string;
    age?: number;
    gender?: string;
    biological_sex?: string;
    emergency_contact?: string;
    emergency_contact_name?: string;
  };
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string, metadata?: Record<string, unknown>) => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ onboarding_completed: boolean; role: string; requires_emergency_contact?: boolean }>;
  signInWithGoogle: (
    credential: string,
    emergencyContact?: string,
    emergencyContactName?: string
  ) => Promise<{ onboarding_completed: boolean; role: string; requires_emergency_contact?: boolean }>;
  updateEmergencyContact: (contact: string, name?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const token = localStorage.getItem("token");
    return token ? readCachedUser() : null;
  });
  const [loading, setLoading] = useState<boolean>(() => {
    const token = localStorage.getItem("token");
    return Boolean(token && !readCachedUser());
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      api.get("/auth/user")
        .then(data => {
          if (data.user) {
            setUser(data.user);
            writeCachedUser(data.user);
          }
        })
        .catch((err: any) => {
          console.error("Session restore check:", err?.message || err);
          // Only clear session when the backend explicitly rejects the token (401/403).
          // Keep session intact on transient network drops or server cold starts.
          if (err?.status === 401 || err?.status === 403 || /invalid.*token|expired|unauthorized/i.test(err?.message || "")) {
            localStorage.removeItem("token");
            writeCachedUser(null);
            setUser(null);
          }
        })
        .finally(() => setLoading(false));
    } else {
      writeCachedUser(null);
      setLoading(false);
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string, metadata?: Record<string, unknown>) => {
    const data = await api.post("/auth/register", { email: email.trim(), password, data: metadata });
    if (data.session?.access_token) {
      localStorage.setItem("token", data.session.access_token);
      localStorage.setItem("userRole", data.user?.role || "user");
      setUser(data.user);
      writeCachedUser(data.user);
    }
    return data;
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const data = await api.post("/auth/login", { email: email.trim(), password });

    if (data.session?.access_token) {
      localStorage.setItem("token", data.session.access_token);
      localStorage.setItem("userRole", data.user?.role || "user");
      setUser(data.user);
      writeCachedUser(data.user);
    }
    return {
      onboarding_completed: data.onboarding_completed,
      role: data.user.role,
      requires_emergency_contact: data.requires_emergency_contact
    };
  }, []);

  const signInWithGoogle = useCallback(async (
    credential: string,
    emergencyContact?: string,
    emergencyContactName?: string
  ) => {
    const data = await api.post("/auth/google", {
      credential,
      emergency_contact: emergencyContact,
      emergency_contact_name: emergencyContactName
    });

    if (data.session?.access_token) {
      localStorage.setItem("token", data.session.access_token);
      localStorage.setItem("userRole", data.user?.role || "user");
      setUser(data.user);
      writeCachedUser(data.user);
    }
    return {
      onboarding_completed: data.onboarding_completed,
      role: data.user.role,
      requires_emergency_contact: data.requires_emergency_contact
    };
  }, []);

  const updateEmergencyContact = useCallback(async (contact: string, name?: string) => {
    const data = await api.post("/auth/emergency-contact", {
      emergency_contact: contact,
      emergency_contact_name: name
    });
    if (data.success) {
      setUser((prev) => {
        if (!prev) return prev;
        const updated = {
          ...prev,
          user_metadata: {
            ...prev.user_metadata,
            emergency_contact: contact,
            emergency_contact_name: name
          }
        };
        writeCachedUser(updated);
        return updated;
      });
    }
    return data;
  }, []);

  const signOut = useCallback(async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin_token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("i18nextLng");
    writeCachedUser(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      signUp, 
      signIn, 
      signInWithGoogle, 
      updateEmergencyContact, 
      signOut 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate("/login", { replace: true });
  }, [user, loading, navigate]);

  if (loading) {
    return <AntiGravityLoading label="Authenticating Telemetry..." />;
  }

  return user ? <>{children}</> : null;
}

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const adminToken = localStorage.getItem("admin_token");
    
    if (!adminToken) {
      navigate("/admin-login", { replace: true });
    } else {
      setIsAdmin(true);
    }
    setLoading(false);
  }, [navigate]);

  if (loading) {
    return <AntiGravityLoading label="Verifying Admin Privileges..." />;
  }

  return isAdmin ? <>{children}</> : null;
}
