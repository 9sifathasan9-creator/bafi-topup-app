import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const NotificationContext = createContext();

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotification must be used within NotificationProvider');
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);

  const fetchNotifications = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    if (data) setNotifications(data);
  }, []);

  useEffect(() => { 
    fetchNotifications(); 
    const interval = setInterval(fetchNotifications, 15000); // ১৫ সেকেন্ড পর পর চেক করবে
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const addNotification = useCallback(async (message, type = 'info', duration = 4000) => {
    const id = `toast-${Date.now()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), duration);

    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data, error } = await supabase.from('notifications').insert({ 
        user_id: user.id, message, type, is_read: false 
      }).select().single();
      
      if (!error && data) {
        setNotifications((prev) => [data, ...prev]);
      }
    }
  }, []);

  const markAllRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await supabase.from('notifications').update({ is_read: true }).eq('user_id', user.id);
  }, []);

  const clearAll = useCallback(async () => {
    setNotifications([]);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await supabase.from('notifications').delete().eq('user_id', user.id);
  }, []);

  const showSuccess = useCallback((msg, dur) => addNotification(msg, 'success', dur), [addNotification]);
  const showError = useCallback((msg, dur) => addNotification(msg, 'error', dur || 5000), [addNotification]);
  const showWarning = useCallback((msg, dur) => addNotification(msg, 'warning', dur), [addNotification]);
  const showInfo = useCallback((msg, dur) => addNotification(msg, 'info', dur), [addNotification]);

  return (
    <NotificationContext.Provider value={{ 
      notifications, toasts, addNotification, showSuccess, showError, showWarning, showInfo, 
      markAllRead, clearAll, unreadCount: notifications.filter(n => !n.is_read).length 
    }}>
      {children}
    </NotificationContext.Provider>
  );
};
export default NotificationContext;
