import React, { useState, useRef } from 'react';
import { Bell, X, Copy, Trash2, CheckCircle, Check, ChevronLeft } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import { useLanguage } from '../../context/LanguageContext';
import { formatRelativeTime } from '../../utils/formatters';

const NotificationList = ({ isOpen, onClose }) => {
  const { notifications, markAllRead, removeNotification } = useNotifications();
  const { language } = useLanguage();
  
  const [selectedIds, setSelectedIds] = useState([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const longPressTimer = useRef(null);

  if (!isOpen) return null;

  const getMessage = (msgObj) => {
    if (typeof msgObj === 'string') return msgObj;
    if (!msgObj) return '';
    return msgObj[language] || msgObj['en'] || msgObj['bn'] || 'Notification';
  };

  const handlePressStart = (id) => { longPressTimer.current = setTimeout(() => { setIsSelecting(true); setSelectedIds([id]); }, 600); };
  const handlePressEnd = () => clearTimeout(longPressTimer.current);
  const handleToggleSelect = (id) => { if (!isSelecting) return; setSelectedIds(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]); };

  const handleCopy = () => {
    const textToCopy = notifications.filter(n => selectedIds.includes(n.id)).map(n => getMessage(n.message)).join('\n\n');
    navigator.clipboard.writeText(textToCopy); setSelectedIds([]); setIsSelecting(false);
  };
  const handleDelete = async () => { for (const id of selectedIds) { await removeNotification(id); } setSelectedIds([]); setIsSelecting(false); };

  return (
    <div className="fixed inset-0 w-screen h-screen z-[99999] bg-[#f3f4f6] dark:bg-gray-900 flex flex-col animate-slide-up">
      
      {/* হেডার (ঠিক মোবাইল অ্যাপের পেজের মতো) */}
      <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex-shrink-0 shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="p-1.5 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-gray-200 transition">
            <ChevronLeft className="w-6 h-6 text-gray-700 dark:text-gray-300" />
          </button>
          <h1 className="text-xl font-bold text-gray-800 dark:text-white">
            {isSelecting ? `${selectedIds.length} Selected` : 'Notifications'}
          </h1>
        </div>
        
        {isSelecting ? (
          <div className="flex items-center gap-2">
            <button onClick={handleCopy} className="p-2 text-blue-600 bg-blue-50 dark:bg-blue-900/30 rounded-lg"><Copy className="w-5 h-5" /></button>
            <button onClick={handleDelete} className="p-2 text-red-600 bg-red-50 dark:bg-red-900/30 rounded-lg"><Trash2 className="w-5 h-5" /></button>
            <button onClick={() => { setIsSelecting(false); setSelectedIds([]); }} className="p-2 text-gray-500"><X className="w-5 h-5" /></button>
          </div>
        ) : (
          <button onClick={markAllRead} className="text-xs font-bold text-purple-600 dark:text-purple-400 flex items-center gap-1 bg-purple-50 dark:bg-purple-900/20 px-3 py-1.5 rounded-lg">
            <CheckCircle className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {/* লিস্ট (পুরো বাকি স্ক্রিন জুড়ে) */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 pb-24">
        {notifications.length === 0 ? (
          <div className="py-20 text-center"><Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" /><p className="text-gray-500 text-lg">No notifications</p></div>
        ) : (
          notifications.map((notif) => {
            const isSelected = selectedIds.includes(notif.id);
            return (
              <div 
                key={notif.id}
                onMouseDown={() => handlePressStart(notif.id)} onMouseUp={handlePressEnd} onMouseLeave={handlePressEnd}
                onTouchStart={() => handlePressStart(notif.id)} onTouchEnd={handlePressEnd}
                onClick={() => {
                  if (isSelecting) handleToggleSelect(notif.id);
                  else if (!notif.is_read) markAllRead();
                }}
                className={`relative p-4 rounded-xl border transition-all ${
                  isSelected ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' : 
                  !notif.is_read ? 'bg-white dark:bg-gray-800 border-blue-200 dark:border-blue-800 shadow-md' : 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700'
                }`}
              >
                <div className="flex items-start gap-3">
                  {notif.image_url && <img src={notif.image_url} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${!notif.is_read ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'} leading-relaxed`}>{getMessage(notif.message)}</p>
                    <p className="text-[11px] text-gray-500 mt-2 font-medium">{formatRelativeTime(notif.created_at)}</p>
                  </div>
                  {isSelecting && (
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${isSelected ? 'bg-purple-600 border-purple-600' : 'border-gray-300'}`}>
                      {isSelected && <Check className="w-4 h-4 text-white" />}
                    </div>
                  )}
                  {!isSelecting && !notif.is_read && <span className="w-2.5 h-2.5 bg-red-500 rounded-full flex-shrink-0 mt-1" />}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
export default NotificationList;
