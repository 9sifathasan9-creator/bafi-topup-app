import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const Modal = ({ isOpen, onClose, title, children, size = 'md', showCloseButton = true, className = '' }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = ''; };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl', xl: 'max-w-4xl', full: 'max-w-7xl',
  };

  // React Portal ব্যবহার করে সরাসরি body তে রেন্ডার করা হচ্ছে
  return createPortal(
    // ইনলাইন স্টাইল দিয়ে মডালকে স্ক্রিনের একদম মাঝখানে ফিক্স করা হলো
    <div 
      style={{ 
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
        zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', 
        padding: '1rem' 
      }}
    >
      
      {/* ব্যাকগ্রাউন্ড ওভারলে */}
      <div 
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)' }}
        className="backdrop-blur-sm animate-fade-in" 
        onClick={onClose}
      />

      {/* মডাল বক্স */}
      <div 
        style={{ position: 'relative', zIndex: 10, width: '100%', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}
        className={`${sizeClasses[size]} bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 animate-scale-in ${className}`}
      >
        
        {/* হেডার */}
        {(title || showCloseButton) && (
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
            {title && <h2 className="text-lg font-bold text-gray-800 dark:text-white">{title}</h2>}
            {!title && <div />}
            {showCloseButton && (
              <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        )}

        {/* বডি */}
        <div className="p-5 overflow-y-auto flex-1">
          {children}
        </div>
        
      </div>
    </div>,
    document.body
  );
};
export default Modal;
