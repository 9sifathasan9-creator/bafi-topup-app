import React, { useState } from 'react';
import { Bell, ChevronLeft, CheckCircle, Info, Check } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import { useLanguage } from '../../context/LanguageContext';
import { formatRelativeTime } from '../../utils/formatters';

const NotificationList = ({ isOpen, onClose }) => {
  const { notifications, markAsRead, markAllRead } = useNotifications(); // markAsRead ব্যবহার করা হয়েছে
  const { language } = useLanguage();
  
  const [selectedNotification, setSelectedNotification] = useState(null);

  if (!isOpen) return null;

  const getMessage = (msgObj) => {
    if (typeof msgObj === 'string') return msgObj;
    if (!msgObj) return '';
    return msgObj[language] || msgObj['en'] || msgObj['bn'] || 'Notification';
  };

  // নোটিফিকেশনে ক্লিক করলে ডিটেইলস ভিউ ওপেন হবে এবং Read মার্ক হবে
  const handleNotificationClick = async (notif) => {
    setSelectedNotification(notif);
    if (!notif.is_read) {
      await markAsRead(notif.id);
    }
  };

  // --- ডিটেইলস ভিউ (Full Screen Message) ---
  if (selectedNotification) {
    return (
      <div className="fixed inset-0 z-[99999] bg-white dark:bg-gray-900 flex flex-col animate-slide-left">
        <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
          <button onClick={() => setSelectedNotification(null)} className="p-1.5 bg-white dark:bg-gray-700 rounded-full shadow-sm border border-gray-200 dark:border-gray-600">
            <ChevronLeft className="w-6 h-6 text-gray-700 dark:text-gray-300" />
          </button>
          <h1 className="text-lg font-bold text-gray-800 dark:text-white">Message Details</h1>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center">
          <div className="w-full max-w-lg bg-gray-50 dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm">
             {selectedNotification.image_url && (
                <img src={selectedNotification.image_url} alt="Notice" className="w-full h-48 object-cover rounded-xl mb-6 shadow-md" />
             )}
             <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{selectedNotification.title || 'System Notice'}</h2>
             <p className="text-xs text-gray-500 mb-6">{formatRelativeTime(selectedNotification.created_at)}</p>
             
             <div className="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                {getMessage(selectedNotification.message)}
             </div>
          </div>
        </div>
      </div>
    );
  }

  // --- লিস্ট ভিউ (Messaging App Style) ---
  return (
    <div className="fixed inset-0 z-[99999] bg-[#f3f4f6] dark:bg-gray-900 flex flex-col animate-slide-up">
      
      {/* হেডার */}
      <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex-shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="p-1.5 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-gray-200 transition">
            <ChevronLeft className="w-6 h-6 text-gray-700 dark:text-gray-300" />
          </button>
          <h1 className="text-xl font-bold text-gray-800 dark:text-white">Notifications</h1>
        </div>
        <button onClick={markAllRead} className="text-xs font-bold text-purple-600 dark:text-purple-400 flex items-center gap-1 bg-purple-50 dark:bg-purple-900/20 px-3 py-1.5 rounded-lg">
          <CheckCircle className="w-4 h-4" /> Mark all read
        </button>
      </div>

      {/* লিস্ট ভিউ */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 pb-24">
        {notifications.length === 0 ? (
          <div className="py-20 text-center"><Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" /><p className="text-gray-500 text-lg">No notifications yet</p></div>
        ) : (
          notifications.map((notif) => (
            <div 
              key={notif.id}
              onClick={() => handleNotificationClick(notif)}
              className={`relative p-4 rounded-xl border transition-all cursor-pointer flex gap-3 items-center ${
                !notif.is_read 
                  ? 'bg-white dark:bg-gray-800 border-blue-300 dark:border-blue-700 shadow-sm' 
                  : 'bg-gray-50 dark:bg-gray-800/50 border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${!notif.is_read ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600' : 'bg-gray-200 dark:bg-gray-700 text-gray-500'}`}>
                <Bell className="w-5 h-5" />
              </div>
              
              <div className="flex-1 min-w-0 pr-4">
                <div className="flex justify-between items-baseline mb-0.5">
                  <h3 className={`text-sm truncate ${!notif.is_read ? 'font-bold text-gray-900 dark:text-white' : 'font-medium text-gray-700 dark:text-gray-300'}`}>
                    {notif.title || 'System Notice'}
                  </h3>
                  <span className="text-[10px] text-gray-400 whitespace-nowrap ml-2">{formatRelativeTime(notif.created_at)}</span>
                </div>
                <p className={`text-xs truncate ${!notif.is_read ? 'text-gray-600 dark:text-gray-400 font-medium' : 'text-gray-500'}`}>
                  {getMessage(notif.message)}
                </p>
              </div>

              {!notif.is_read && (
                <div className="w-2.5 h-2.5 bg-purple-500 rounded-full flex-shrink-0"></div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
export default NotificationList;
