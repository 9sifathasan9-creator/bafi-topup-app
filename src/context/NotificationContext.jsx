import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const NotificationContext = createContext();

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotification must be used within NotificationProvider');
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const timersRef = useRef({});

  // ডাটাবেস থেকে নোটিফিকেশন লোড করা
  const fetchNotifications = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(50);
    if (data) setNotifications(data);
  }, []);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const addNotification = useCallback(async (message, type = 'info', duration = 4000, title = 'Notice') => {
    const id = `notif-${Date.now()}`;
    const newNotif = { id, message, type, title, is_read: false, created_at: new Date().toISOString() };
    setNotifications((prev) => [newNotif, ...prev]);

    // ডাটাবেসে সেভ করা
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from('notifications').insert({ user_id: user.id, title, message, type });
    }

    if (duration > 0) {
      timersRef.current[id] = setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, duration);
    }
    return id;
  }, []);

  const removeNotification = useCallback((id) => setNotifications((prev) => prev.filter((n) => n.id !== id)), []);
  const showSuccess = useCallback((msg, dur) => addNotification(msg, 'success', dur), [addNotification]);
  const showError = useCallback((msg, dur) => addNotification(msg, 'error', dur || 5000), [addNotification]);
  const showWarning = useCallback((msg, dur) => addNotification(msg, 'warning', dur), [addNotification]);
  const showInfo = useCallback((msg, dur) => addNotification(msg, 'info', dur), [addNotification]);

  // ডাটাবেসে রিড মার্ক করা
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

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, removeNotification, showSuccess, showError, showWarning, showInfo, markAllRead, markAsRead: () => {}, clearAll, unreadCount: notifications.filter(n => !n.is_read).length, totalCount: notifications.length, hasUnread: notifications.some(n => !n.is_read) }}>
      {children}
    </NotificationContext.Provider>
  );
};
export default NotificationContext;
