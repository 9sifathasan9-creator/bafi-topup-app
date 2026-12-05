import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const NotificationContext = createContext();
export const useNotification = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);

  const fetchNotifications = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    if (data) setNotifications(data.filter(n => !n.deleted_by_user));
  }, []);

  useEffect(() => { 
    fetchNotifications(); 
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const addNotification = useCallback(async (message, type = 'info', duration = 4000) => {
    const id = `toast-${Date.now()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), duration);

    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      // ল্যাঙ্গুয়েজ অবজেক্ট হিসেবে সেভ হবে (বাংলা ও ইংরেজি)
      const msgObj = typeof message === 'string' ? { en: message, bn: message } : message;
      const { data, error } = await supabase.from('notifications').insert({ 
        user_id: user.id, title: 'System', message: msgObj, is_read: false 
      }).select().single();
      if (!error && data) setNotifications((prev) => [data, ...prev]);
    }
  }, []);

  const removeNotification = useCallback(async (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    await supabase.from('notifications').delete().eq('id', id);
  }, []);

  
  
  const deleteLocalNotifications = useCallback(async (ids) => {
    setNotifications((prev) => prev.filter((n) => !ids.includes(n.id)));
    for (const id of ids) {
      await supabase.from('notifications').update({ deleted_by_user: true }).eq('id', id);
    }
  }, []);

  const markAsRead = useCallback(async (id) => {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await supabase.from('notifications').update({ is_read: true }).eq('id', id);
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
      markAsRead, markAllRead, deleteLocalNotifications, clearAll, unreadCount: notifications.filter(n => !n.is_read).length 
    }}>
      {children}
    </NotificationContext.Provider>
  );
};
