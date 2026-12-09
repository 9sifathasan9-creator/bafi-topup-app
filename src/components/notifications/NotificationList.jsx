import React, { useState, useEffect } from 'react';
import { Bell, ChevronLeft, CheckCircle, Trash2, ChevronRight, FileText } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import { useLanguage } from '../../context/LanguageContext';
import { formatRelativeTime, formatBDT } from '../../utils/formatters';

const NotificationList = ({ isOpen, onClose }) => {
  const { notifications, markAsRead, markAllRead, deleteLocalNotifications } = useNotifications();
  const { language } = useLanguage();
  
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(null);

  // মোবাইলের ব্যাক বাটন হ্যান্ডেল করা
  useEffect(() => {
    if (isOpen) {
      window.history.pushState({ notificationOpen: true }, '');
      const handlePopState = () => {
        if (currentIndex !== null) {
          setCurrentIndex(null); // ডিটেইলস ভিউ থেকে লিস্টে ফিরবে
          window.history.pushState({ notificationOpen: true }, ''); // আবার ব্যাক বাটন ব্লক করবে
        } else {
          onClose(); // লিস্ট ভিউ থেকে বের হয়ে যাবে
        }
      };
      window.addEventListener('popstate', handlePopState);
      return () => window.removeEventListener('popstate', handlePopState);
    }
  }, [isOpen, currentIndex, onClose]);

  if (!isOpen) return null;

  const getMessage = (msgObj) => {
    if (typeof msgObj === 'string') return msgObj;
    if (!msgObj) return '';
    return msgObj[language] || msgObj['en'] || msgObj['bn'] || 'Notification';
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    await deleteLocalNotifications(selectedIds);
    setSelectedIds([]); setIsSelecting(false);
  };

  const openMessage = async (index) => {
    setCurrentIndex(index);
    const notif = notifications[index];
    if (!notif.is_read) await markAsRead(notif.id);
  };

  // --- ডিটেইলস ভিউ (ব্যাংকিং রসিদ স্টাইল) ---
  if (currentIndex !== null) {
    const notif = notifications[currentIndex];
    return (
      <div className="fixed inset-0 z-[99999] bg-[#f3f4f6] dark:bg-gray-900 flex flex-col animate-slide-left">
        <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex-shrink-0 shadow-sm">
          <button onClick={() => setCurrentIndex(null)} className="p-1.5 bg-gray-100 dark:bg-gray-700 rounded-full shadow-sm">
            <ChevronLeft className="w-6 h-6 text-gray-700 dark:text-gray-300" />
          </button>
          <div className="flex items-center gap-2">
            <button onClick={() => currentIndex > 0 && openMessage(currentIndex - 1)} disabled={currentIndex === 0} className="p-2 disabled:opacity-30"><ChevronLeft className="w-5 h-5 text-gray-500" /></button>
            <span className="text-xs font-bold text-gray-400">{currentIndex + 1} / {notifications.length}</span>
            <button onClick={() => currentIndex < notifications.length - 1 && openMessage(currentIndex + 1)} disabled={currentIndex === notifications.length - 1} className="p-2 disabled:opacity-30"><ChevronRight className="w-5 h-5 text-gray-500" /></button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col items-center">
          <div className="w-full max-w-lg bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-xl relative overflow-hidden">
             
             {/* হেডার (লোগো ও অফিসিয়াল ট্যাগ) */}
             <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700">
                <img src="/icon-192.png" className="w-10 h-10 rounded-lg object-cover" />
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white leading-tight">BAFI Topup</h3>
                  <p className="text-xs text-gray-500">Official Notification</p>
                </div>
                <FileText className="w-8 h-8 text-gray-200 dark:text-gray-700 ml-auto" />
             </div>

             <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{notif.title || 'System Update'}</h2>
             <p className="text-xs text-gray-500 mb-6">{new Date(notif.created_at).toLocaleString()}</p>
             
             {notif.image_url && (
                <img src={notif.image_url} alt="Notice" className="w-full h-auto max-h-48 object-cover rounded-xl mb-6 shadow-sm" />
             )}

             {/* ব্যাংকিং স্টাইল ট্রানজেকশন সামারি (যদি থাকে) */}
             {notif.balance_after !== null && notif.balance_after !== undefined && (
               <div className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-4 mb-6">
                 <div className="flex justify-between items-center mb-2">
                   <span className="text-sm text-gray-500">New Balance</span>
                   <span className="text-lg font-bold text-green-600">{formatBDT(notif.balance_after)}</span>
                 </div>
                 <p className="text-[10px] text-gray-400 text-center">This is your updated wallet balance.</p>
               </div>
             )}

             <div className="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap text-sm">
                {getMessage(notif.message)}
             </div>

             <div className="mt-8 pt-4 border-t border-gray-100 dark:border-gray-700 text-center">
                <p className="text-[10px] text-gray-400">This is an auto-generated message. Please do not reply.</p>
             </div>
          </div>
        </div>
      </div>
    );
  }

  // --- ইনবক্স ভিউ ---
  return (
    <div className="fixed inset-0 z-[99999] bg-[#f3f4f6] dark:bg-gray-900 flex flex-col animate-slide-up">
      <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex-shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="p-1.5 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-gray-200 transition"><ChevronLeft className="w-6 h-6 text-gray-700 dark:text-gray-300" /></button>
          <h1 className="text-xl font-bold text-gray-800 dark:text-white">{isSelecting ? `${selectedIds.length} Selected` : 'Inbox'}</h1>
        </div>
        
        {isSelecting ? (
          <button onClick={handleDeleteSelected} className="p-2 text-red-600 bg-red-50 dark:bg-red-900/30 rounded-lg"><Trash2 className="w-5 h-5" /></button>
        ) : (
          <button onClick={markAllRead} className="text-xs font-bold text-purple-600 dark:text-purple-400 flex items-center gap-1 bg-purple-50 dark:bg-purple-900/20 px-3 py-1.5 rounded-lg"><CheckCircle className="w-4 h-4" /> Mark all read</button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 pb-24">
        {notifications.length === 0 ? (
          <div className="py-20 text-center"><Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" /><p className="text-gray-500 text-lg">No messages yet</p></div>
        ) : (
          notifications.map((notif, idx) => (
            <div 
              key={notif.id}
              onClick={() => openMessage(idx)}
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
                  <h3 className={`text-sm truncate ${!notif.is_read ? 'font-bold text-gray-900 dark:text-white' : 'font-medium text-gray-700 dark:text-gray-300'}`}>{notif.title || 'System Notice'}</h3>
                  <span className="text-[10px] text-gray-400 whitespace-nowrap ml-2">{formatRelativeTime(notif.created_at)}</span>
                </div>
                <p className={`text-xs truncate ${!notif.is_read ? 'text-gray-600 dark:text-gray-400 font-medium' : 'text-gray-500'}`}>
                  {getMessage(notif.message)}
                </p>
              </div>

              {!notif.is_read && <div className="w-2.5 h-2.5 bg-purple-500 rounded-full flex-shrink-0"></div>}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
export default NotificationList;
