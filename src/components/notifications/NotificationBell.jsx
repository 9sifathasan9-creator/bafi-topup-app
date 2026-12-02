import React, { useState, useRef, useEffect } from 'react';
import { Bell, X, Check, Trash2 } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import { useLanguage } from '../../context/LanguageContext';
import { formatRelativeTime } from '../../utils/formatters';

const NotificationBell = () => {
  const { notifications, unreadCount, markAllRead, removeNotification, clearAll } = useNotifications();
  const { language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsOpen(false);
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const getMessage = (msgObj) => {
    if (typeof msgObj === 'string') return msgObj;
    if (!msgObj) return '';
    return msgObj[language] || msgObj['en'] || msgObj['bn'] || 'Notification';
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button onClick={() => setIsOpen(!isOpen)} className="relative p-1.5 sm:p-2 bg-white dark:bg-white/10 shadow-sm border border-gray-200 dark:border-none backdrop-blur-lg rounded-lg text-slate-700 dark:text-white hover:bg-gray-50 dark:hover:bg-white/20 transition">
        <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center border border-white animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="fixed sm:absolute top-16 sm:top-auto right-4 left-4 sm:left-auto sm:right-0 sm:mt-2 sm:w-96 bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700 z-50 animate-scale-in">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
              <h3 className="font-bold text-gray-800 dark:text-white text-sm">Notifications {unreadCount > 0 && `(${unreadCount})`}</h3>
              <div className="flex items-center gap-1">
                <button onClick={markAllRead} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg" title="Mark all read"><Check className="w-4 h-4" /></button>
                <button onClick={clearAll} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg" title="Clear all"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="max-h-[60vh] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="py-10 text-center"><Bell className="w-8 h-8 text-gray-300 mx-auto mb-2" /><p className="text-sm text-gray-500">No notifications</p></div>
              ) : (
                notifications.map((notif) => (
                  <div key={notif.id} className={`px-4 py-3 border-b border-gray-100 dark:border-gray-700 ${!notif.is_read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}>
                    <div className="flex items-start gap-3">
                      {notif.image_url && <img src={notif.image_url} className="w-10 h-10 rounded object-cover flex-shrink-0" />}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-800 dark:text-white leading-snug">{getMessage(notif.message)}</p>
                        <p className="text-[10px] text-gray-500 mt-1">{formatRelativeTime(notif.created_at)}</p>
                      </div>
                      <button onClick={() => removeNotification(notif.id)} className="text-gray-400 hover:text-red-500"><X className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
export default NotificationBell;
