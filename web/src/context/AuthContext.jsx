import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { apiRequest } from '../lib/apiClient';

const AuthContext = createContext();

const DEMO_PROFILES = {
  USER: {
    id: 'demo-user-id',
    email: 'demo@trackflow.dev',
    full_name: 'Recruiter Demo',
    role: 'DEMO',
    status: 'ACTIVE',
  },
  ADMIN: {
    id: 'demo-admin-id',
    email: 'hafizur@trackflow.dev',
    full_name: 'Hafizur Rahman (Admin)',
    role: 'ADMIN',
    status: 'ACTIVE',
  },
};

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadRealProfile = async (sessionUser) => {
    try {
      const res = await apiRequest('/api/users/me');
      if (res?.profile) {
        setProfile(res.profile);
        return;
      }
    } catch {
      // Fallback to basic metadata if backend is offline during local UI preview
    }
    setProfile({
      id: sessionUser.id,
      email: sessionUser.email,
      full_name: sessionUser.user_metadata?.name || sessionUser.email?.split('@')[0],
      role: 'USER',
      status: 'ACTIVE',
    });
  };

  useEffect(() => {
    const savedDemo = sessionStorage.getItem('tf-demo-role');
    if (savedDemo && DEMO_PROFILES[savedDemo]) {
      const p = DEMO_PROFILES[savedDemo];
      setUser({ id: p.id, email: p.email, isDemo: true });
      setProfile(p);
      setLoading(false);
      return;
    }

    let mounted = true;
    const initSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        const sessionUser = data?.session?.user ?? null;
        setUser(sessionUser);
        if (sessionUser) {
          await loadRealProfile(sessionUser);
        }
      } catch {
        // Supabase env not configured yet — demo mode still works
      } finally {
        if (mounted) setLoading(false);
      }
    };

    initSession();

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        await loadRealProfile(u);
      } else if (!sessionStorage.getItem('tf-demo-role')) {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const loginAsDemo = (roleKey = 'USER') => {
    const p = DEMO_PROFILES[roleKey] || DEMO_PROFILES.USER;
    sessionStorage.setItem('tf-demo-role', roleKey);
    setUser({ id: p.id, email: p.email, isDemo: true });
    setProfile(p);
  };

  const signOut = async () => {
    sessionStorage.removeItem('tf-demo-role');
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore if offline/demo
    }
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isDemo: Boolean(user?.isDemo),
        isAdmin: profile?.role === 'ADMIN',
        loading,
        loginAsDemo,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
