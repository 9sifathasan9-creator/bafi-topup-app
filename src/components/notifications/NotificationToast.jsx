import React from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';

const NotificationToast = ({ position = 'top-right' }) => {
  const { toasts } = useNotification();

  const getTypeStyles = (type) => {
    switch (type) {
      case 'success': return { icon: CheckCircle, bg: 'bg-green-50 dark:bg-green-900/30', border: 'border-l-green-500', iconColor: 'text-green-500' };
      case 'error': return { icon: XCircle, bg: 'bg-red-50 dark:bg-red-900/30', border: 'border-l-red-500', iconColor: 'text-red-500' };
      case 'warning': return { icon: AlertTriangle, bg: 'bg-yellow-50 dark:bg-yellow-900/30', border: 'border-l-yellow-500', iconColor: 'text-yellow-500' };
      default: return { icon: Info, bg: 'bg-blue-50 dark:bg-blue-900/30', border: 'border-l-blue-500', iconColor: 'text-blue-500' };
    }
  };

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-[calc(100%-2rem)] sm:w-96 pointer-events-none">
      {toasts.map((toast) => {
        const styles = getTypeStyles(toast.type);
        const Icon = styles.icon;
        return (
          <div key={toast.id} className={`flex items-start gap-3 p-4 rounded-xl shadow-lg border-l-4 backdrop-blur-lg animate-slide-down pointer-events-auto ${styles.bg} ${styles.border}`}>
            <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${styles.iconColor}`} />
            <p className="flex-1 text-sm font-medium text-gray-800 dark:text-white break-words">{toast.message}</p>
          </div>
        );
      })}
    </div>
  );
};
export default NotificationToast;
