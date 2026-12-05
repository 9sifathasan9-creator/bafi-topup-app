import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Megaphone, X, ExternalLink } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useGames } from '../../hooks/useGames';
import { supabase } from '../../supabaseClient';
import { ROUTES } from '../../utils/constants';
import GameGrid from '../../components/games/GameGrid';
import Modal from '../../components/ui/Modal';

const Home = () => {
  const { t } = useLanguage();
  const { filteredGames, loading } = useGames();
  const [notices, setNotices] = useState([]);
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [currentNotice, setCurrentNotice] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);

  const touchStartX = useRef(null); const touchEndX = useRef(null);

  useEffect(() => {
    const fetchNotices = async () => {
      const { data, error } = await supabase.from('notices').select('*').order('created_at', { ascending: false }).limit(5);
      if (!error && data) setNotices(data);
    };
    fetchNotices();
    const interval = setInterval(fetchNotices, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (notices.length <= 1 || isInteracting) return;
    const interval = setInterval(() => setCurrentNotice((prev) => (prev + 1) % notices.length), 4000);
    return () => clearInterval(interval);
  }, [notices, isInteracting]);

  const handleTouchStart = (e) => { touchStartX.current = e.targetTouches[0].clientX; setIsInteracting(true); };
  const handleTouchMove = (e) => { touchEndX.current = e.targetTouches[0].clientX; };
  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) { setIsInteracting(false); return; }
    const distance = touchStartX.current - touchEndX.current;
    if (distance > 50) setCurrentNotice((prev) => (prev + 1) % notices.length);
    else if (distance < -50) setCurrentNotice((prev) => (prev - 1 + notices.length) % notices.length);
    setTimeout(() => setIsInteracting(false), 3000); touchStartX.current = null; touchEndX.current = null;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f4f6] dark:bg-gray-900">
      <section className="px-3 pt-3 pb-2 flex-1">
        <div className="max-w-5xl mx-auto flex flex-col items-center justify-center text-center">
          
          <div className="flex flex-col items-center justify-center mb-3">
            <div className="glow-effect p-0.5 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl mb-2">
              <img src="/icon-192.png" alt="BAFI Topup" className="w-12 h-12 rounded-xl object-cover" />
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-white leading-none">
              BAFI <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-500">Topup</span>
            </h1>
          </div>

          {/* eFootball Style Banner */}
          {notices.length > 0 && (
            <div className="w-full max-w-2xl mx-auto mb-6 mt-2 relative">
              <div className="overflow-hidden rounded-2xl border border-purple-500/30 shadow-2xl touch-pan-y relative group" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
                <div className="flex transition-transform duration-500 ease-in-out h-full" style={{ transform: `translateX(-${currentNotice * 100}%)` }}>
                  {notices.map((notice) => (
                    <div key={notice.id} onClick={() => setSelectedNotice(notice)} className="w-full flex-shrink-0 relative cursor-pointer flex flex-col bg-gray-900">
                      
                      {/* ইমেজ এবং টাইটেল পজিশন লজিক */}
                      <div className={`relative w-full ${notice.banner_title_position === 'under' ? 'aspect-[16/9]' : 'aspect-[2.5/1] sm:aspect-[16/9]'}`}>
                        {notice.banner_image ? (
                          <img src={notice.banner_image} alt="Notice" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-purple-900 to-indigo-900 flex items-center justify-center"><Megaphone className="w-12 h-12 text-white/20" /></div>
                        )}
                        
                        {notice.banner_title_position === 'inside' && (
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex flex-col justify-end p-5">
                            <span className="bg-red-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded w-max mb-1 animate-pulse">LIVE</span>
                            <h3 className="text-white font-bold text-xl sm:text-2xl leading-tight line-clamp-1 drop-shadow-md">{notice.title}</h3>
                            <p className="text-white/80 text-xs sm:text-sm line-clamp-1">{notice.short_content}</p>
                          </div>
                        )}
                      </div>
                      
                      {notice.banner_title_position === 'under' && (
                        <div className="p-4 bg-white dark:bg-gray-800">
                          <span className="text-[10px] text-red-500 font-bold mb-1 block">LIVE UPDATE</span>
                          <h3 className="text-gray-900 dark:text-white font-bold text-lg leading-tight line-clamp-1">{notice.title}</h3>
                          <p className="text-gray-500 dark:text-gray-400 text-xs line-clamp-1">{notice.short_content}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              
              {notices.length > 1 && (
                <div className="flex justify-center gap-1.5 mt-2">
                  {notices.map((_, idx) => (
                    <button key={idx} onClick={() => { setCurrentNotice(idx); setIsInteracting(true); setTimeout(()=>setIsInteracting(false), 3000); }} className={`h-1 rounded-full transition-all ${currentNotice === idx ? 'bg-purple-500 w-4' : 'bg-gray-600 w-1'}`} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="px-3 pb-12 mt-2">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm md:text-base font-bold text-slate-800 dark:text-white">{t('popularGames') || 'Popular Games'}</h2>
            <Link to={ROUTES.GAMES} className="text-[10px] text-purple-600 dark:text-purple-400 font-bold flex items-center gap-0.5">View All <ArrowRight className="w-3 h-3" /></Link>
          </div>
          <GameGrid games={filteredGames.slice(0, 8)} loading={loading} columns="auto" />
        </div>
      </section>

      {/* eFootball Style Notice Details Modal */}
      <Modal isOpen={!!selectedNotice} onClose={() => setSelectedNotice(null)} title="" size="lg" showCloseButton={false}>
        {selectedNotice && (
          <div className="relative -m-5">
            {/* ফুল ডিটেইলস ইমেজ */}
            {selectedNotice.full_details_image ? (
              <div className="relative w-full aspect-video">
                <img src={selectedNotice.full_details_image} alt="Banner" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent" />
                <button onClick={() => setSelectedNotice(null)} className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full backdrop-blur z-10"><X className="w-5 h-5" /></button>
                
                {selectedNotice.full_title_position === 'on' && (
                  <h2 className="absolute bottom-4 left-4 text-2xl sm:text-3xl font-black text-white drop-shadow-lg z-10">{selectedNotice.title}</h2>
                )}
              </div>
            ) : (
              <div className="p-5 pb-0 flex justify-between items-start">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{selectedNotice.title}</h2>
                <button onClick={() => setSelectedNotice(null)} className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full"><X className="w-5 h-5" /></button>
              </div>
            )}
            
            <div className="p-5 space-y-4 bg-white dark:bg-gray-800">
              {selectedNotice.full_details_image && selectedNotice.full_title_position === 'under' && (
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">{selectedNotice.title}</h2>
              )}

              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{selectedNotice.description || selectedNotice.content}</p>
              
              {/* বাটন পজিশন লজিক */}
              {selectedNotice.buttons && selectedNotice.buttons.length > 0 && (
                <div className={`space-y-2 mt-4 pt-4 ${selectedNotice.button_position === 'under' ? 'border-t border-gray-100 dark:border-gray-700' : 'absolute bottom-4 left-4 right-4 z-10'}`}>
                  {selectedNotice.buttons.map((btn, i) => (
                    <a key={i} href={btn.link} target="_blank" rel="noreferrer" className="block">
                      <button className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition shadow-lg ${selectedNotice.button_position === 'inside' ? 'bg-white/90 text-purple-800 backdrop-blur-md' : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:shadow-xl'}`}>
                        {btn.icon && <img src={btn.icon} className="w-5 h-5 rounded-full object-cover" />}
                        {btn.name}
                        {!btn.icon && <ExternalLink className="w-4 h-4" />}
                      </button>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
export default Home;
