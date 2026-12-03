import React, { useState, useEffect } from 'react';
import { MessageCircle, X, ExternalLink, HelpCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { getSettings } from '../../supabaseClient';

const ChatWidget = () => {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [helpApps, setHelpApps] = useState([]);

  useEffect(() => {
    const loadApps = async () => {
      const settings = await getSettings();
      if (settings.help_apps) setHelpApps(settings.help_apps);
    };
    loadApps();
  }, []);

  const getWhatsAppLink = (number) => {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    return isMobile ? `whatsapp://send?phone=${number}` : `https://wa.me/${number}`;
  };

  return (
    <>
      {!isOpen && (
        <button onClick={() => setIsOpen(true)} className="fixed bottom-20 md:bottom-6 right-4 z-40 w-12 h-12 bg-gradient-to-br from-purple-600 to-blue-600 text-white rounded-full flex items-center justify-center shadow-xl hover:scale-110 transition" aria-label="Open chat">
          <MessageCircle className="w-6 h-6" />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-50 w-[calc(100vw-2rem)] sm:w-80 h-[400px] max-h-[70vh] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden animate-slide-up">
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white flex-shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-white/20 rounded-full flex items-center justify-center"><MessageCircle className="w-4 h-4" /></div>
              <div>
                <p className="text-sm font-bold">{t('support') || 'Support'}</p>
                <p className="text-[10px] opacity-90 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-400 rounded-full" />Online</p>
              </div>
            </div>
            <button onClick={() => { setIsOpen(false); setShowHelp(false); }} className="p-1 hover:bg-white/20 rounded-lg transition"><X className="w-5 h-5" /></button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 dark:bg-gray-900/50">
            {!showHelp ? (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                <div className="w-16 h-16 bg-gray-200 dark:bg-gray-800 rounded-full flex items-center justify-center"><HelpCircle className="w-8 h-8 text-gray-400" /></div>
                <div>
                  <h3 className="text-sm font-bold text-gray-800 dark:text-white mb-1">Get Help</h3>
                  <p className="text-xs text-gray-500 max-w-[200px]">Our live chat is under development. Please reach out via other channels.</p>
                </div>
                <button onClick={() => setShowHelp(true)} className="w-full py-2.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 font-bold rounded-lg hover:bg-purple-200 transition">Get Help Now</button>
              </div>
            ) : (
              <div className="space-y-3">
                <button onClick={() => setShowHelp(false)} className="text-xs text-purple-600 font-bold mb-2">&larr; Back</button>
                {helpApps.length === 0 ? (
                  <p className="text-center text-xs text-gray-500 py-10">No help apps configured.</p>
                ) : (
                  helpApps.map((app, idx) => (
                    <a 
                      key={idx} 
                      href={app.deep_link || app.web_link} 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition"
                    >
                      {app.icon ? (
                        <img src={app.icon} alt={app.name} className="w-8 h-8 object-contain" />
                      ) : (
                        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center"><ExternalLink className="w-4 h-4 text-gray-500" /></div>
                      )}
                      <span className="flex-1 text-sm font-bold text-gray-800 dark:text-white">{app.name}</span>
                      <ExternalLink className="w-4 h-4 text-gray-400" />
                    </a>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
export default ChatWidget;
