import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, ADMIN_EMAIL } from '../supabaseClient';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isGrandAdmin, setIsGrandAdmin] = useState(false);

  const setUserAndRoles = useCallback((currentUser) => {
    if (currentUser) {
      setUser(currentUser);
      const grand = currentUser.email === ADMIN_EMAIL;
      setIsGrandAdmin(grand);
      if (grand) setIsAdmin(true);
      else setIsAdmin(false);
    } else {
      setUser(null);
      setIsAdmin(false);
      setIsGrandAdmin(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const initSession = async () => {
      try {
        const { data: { session: s } } = await supabase.auth.getSession();
        if (isMounted) { setSession(s); setUserAndRoles(s?.user || null); }
      } catch (err) { console.error('Session init error:', err); }
      finally { if (isMounted) setLoading(false); }
    };
    initSession();

    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      if (isMounted) { setSession(s); setUserAndRoles(s?.user || null); setLoading(false); }
    });

    return () => { isMounted = false; sub?.subscription?.unsubscribe(); };
  }, [setUserAndRoles]);

  // Approved Admin চেক
  useEffect(() => {
    const checkApprovedAdmin = async () => {
      if (!user || user.email === ADMIN_EMAIL) return;
      const { data } = await supabase
        .from('approved_admins')
        .select('id')
        .eq('email', user.email)
        .eq('is_active', true)
        .single();
      setIsAdmin(!!data);
    };
    checkApprovedAdmin();
  }, [user]);

  const login = useCallback(async (email, password) => {
    try {
      const cleanEmail = email.trim().toLowerCase();
      const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
      if (error) throw error;
      setUserAndRoles(data.user);
      return { success: true, user: data.user };
    } catch (err) { return { success: false, error: err.message }; }
  }, [setUserAndRoles]);

  const register = useCallback(async (email, password, metadata = {}) => {
    try {
      const cleanEmail = email.trim().toLowerCase();
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail, password,
        options: { data: { ...metadata, role: 'user' } },
      });
      if (error) throw error;
      return { success: true, user: data.user };
    } catch (err) { return { success: false, error: err.message }; }
  }, []);

  const logout = useCallback(async () => {
    try {
      const { error } = await supabase.auth.signOut();
      try { sessionStorage.removeItem('admin_special_verified'); } catch {}
      if (error) throw error;
      setUser(null); setSession(null); setIsAdmin(false); setIsGrandAdmin(false);
      return { success: true };
    } catch (err) { return { success: false, error: err.message }; }
  }, []);

  const resetPassword = useCallback(async (email) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase());
      if (error) throw error;
      return { success: true };
    } catch (err) { return { success: false, error: err.message }; }
  }, []);

  const updatePassword = useCallback(async (newPassword) => {
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      return { success: true };
    } catch (err) { return { success: false, error: err.message }; }
  }, []);

  const updateEmail = useCallback(async (newEmail) => {
    try {
      const { error } = await supabase.auth.updateUser({ email: newEmail.trim().toLowerCase() });
      if (error) throw error;
      return { success: true };
    } catch (err) { return { success: false, error: err.message }; }
  }, []);

  const isAuthenticated = !!user;
  const isUser = !isAdmin;
  const userEmail = user?.email || '';
  const userId = user?.id || null;

  const value = {
    user, session, loading, login, register, logout, resetPassword, updatePassword, updateEmail,
    isAuthenticated, isAdmin, isGrandAdmin, isUser, userEmail, userId,
    role: isGrandAdmin ? 'grand_admin' : isAdmin ? 'admin' : 'user',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
