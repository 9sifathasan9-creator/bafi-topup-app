import React, { useState, useEffect } from 'react';
import { MessageCircle, X, ExternalLink, HelpCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { getSettings } from '../../supabaseClient';

const ChatWidget = () => {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [helpApps, setHelpApps] = useState([]);

  useEffect(() => {
    const loadApps = async () => {
      const settings = await getSettings();
      if (settings.help_apps && settings.help_apps.length > 0) {
        setHelpApps(settings.help_apps);
      } else {
        // ডিফল্ট কিছু অ্যাপ (যদি অ্যাডমিন কিছু অ্যাড না করে থাকে)
        setHelpApps([
          { name: 'WhatsApp', icon: 'https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg', deep_link: 'whatsapp://send?phone=8801700000000', web_link: 'https://wa.me/8801700000000' },
          { name: 'Messenger', icon: 'https://upload.wikimedia.org/wikipedia/commons/b/be/Facebook_Messenger_logo_2020.svg', deep_link: 'fb-messenger://user/12345', web_link: 'https://m.me/12345' }
        ]);
      }
    };
    loadApps();
  }, []);

  return (
    <>
      {!isOpen && (
        <button onClick={() => setIsOpen(true)} className="fixed bottom-20 md:bottom-6 right-4 z-40 w-12 h-12 bg-gradient-to-br from-purple-600 to-blue-600 text-white rounded-full flex items-center justify-center shadow-xl hover:scale-110 transition" aria-label="Open chat">
          <MessageCircle className="w-6 h-6" />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-50 w-[calc(100vw-2rem)] sm:w-80 h-[420px] max-h-[70vh] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden animate-slide-up">
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white flex-shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-white/20 rounded-full flex items-center justify-center"><MessageCircle className="w-4 h-4" /></div>
              <div>
                <p className="text-sm font-bold">{t('support') || 'Support'}</p>
                <p className="text-[10px] opacity-90 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-400 rounded-full" />Online</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-white/20 rounded-lg transition"><X className="w-5 h-5" /></button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 dark:bg-gray-900/50 flex flex-col">
            <div className="text-center mb-4">
              <div className="w-12 h-12 bg-gray-200 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-2"><HelpCircle className="w-6 h-6 text-gray-400" /></div>
              <h3 className="text-sm font-bold text-gray-800 dark:text-white mb-1">Get Help</h3>
              <p className="text-[11px] text-gray-500 px-2">Live chat is under development. Please contact us via:</p>
            </div>
            
            <div className="space-y-2 flex-1">
              {helpApps.map((app, idx) => (
                <a 
                  key={idx} 
                  href={app.deep_link || app.web_link} 
                  target="_blank" 
                  rel="noreferrer"
                  className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md hover:-translate-y-0.5 transition"
                >
                  {app.icon ? (
                    <img src={app.icon} alt={app.name} className="w-8 h-8 object-contain rounded-full" />
                  ) : (
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center"><ExternalLink className="w-4 h-4 text-gray-500" /></div>
                  )}
                  <span className="flex-1 text-sm font-bold text-gray-800 dark:text-white">{app.name}</span>
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
export default ChatWidget;
