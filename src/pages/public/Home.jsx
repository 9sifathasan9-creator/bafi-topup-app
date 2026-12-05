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
      if (error) console.error('Error fetching notices:', error);
      if (!error && data) setNotices(data);
    };
    fetchNotices();

    const subscription = supabase
      .channel('public:notices')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notices' }, () => {
        fetchNotices();
      })
      .subscribe();

    return () => { supabase.removeChannel(subscription); };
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

          {/* eFootball Style Banner (ইমেজ এবং টাইটেল আলাদা) */}
          {notices.length > 0 && (
            <div className="w-full max-w-2xl mx-auto mb-6 mt-2 relative">
              <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 shadow-lg touch-pan-y relative bg-white dark:bg-gray-800" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
                <div className="flex transition-transform duration-500 ease-in-out h-full" style={{ transform: `translateX(-${currentNotice * 100}%)` }}>
                  {notices.map((notice) => {
                    const imgUrl = notice.banner_image || notice.image_url;
                    const shortDesc = notice.short_content || notice.content || 'Click to read more...';
                    
                    return (
                      <div key={notice.id} onClick={() => setSelectedNotice(notice)} className="w-full flex-shrink-0 cursor-pointer flex flex-col">
                        {/* ইমেজের জায়গা */}
                        <div className="relative w-full aspect-[16/9] sm:aspect-[2.5/1] bg-gray-100 dark:bg-gray-900">
                          {imgUrl ? (
                            <img src={imgUrl} alt="Notice" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-purple-900 to-indigo-900 flex items-center justify-center"><Megaphone className="w-12 h-12 text-white/20" /></div>
                          )}
                          <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded animate-pulse">LIVE</span>
                        </div>

                        {/* ইমেজের নিচে টাইটেল */}
                        <div className="p-4 text-left">
                          <h3 className="text-gray-900 dark:text-white font-bold text-lg leading-tight line-clamp-1">{notice.title}</h3>
                          <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 mt-1">{shortDesc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              
              {notices.length > 1 && (
                <div className="flex justify-center gap-1.5 mt-2">
                  {notices.map((_, idx) => (
                    <button key={idx} onClick={() => { setCurrentNotice(idx); setIsInteracting(true); setTimeout(()=>setIsInteracting(false), 3000); }} className={`h-1 rounded-full transition-all ${currentNotice === idx ? 'bg-purple-500 w-4' : 'bg-gray-400 dark:bg-gray-600 w-1'}`} />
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

      {/* Notice Details Modal */}
      <Modal isOpen={!!selectedNotice} onClose={() => setSelectedNotice(null)} title="" size="lg" showCloseButton={false}>
        {selectedNotice && (
          <div className="relative -m-5">
            {(() => {
              const fullImg = selectedNotice.full_details_image || selectedNotice.banner_image || selectedNotice.image_url;
              const fullDesc = selectedNotice.description || selectedNotice.content;
              const hasButtons = selectedNotice.buttons && selectedNotice.buttons.length > 0;
              
              return (
                <>
                  {fullImg ? (
                    <div className="relative w-full aspect-video sm:aspect-[2.5/1]">
                      <img src={fullImg} alt="Banner" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-black/40 to-transparent" />
                      <button onClick={() => setSelectedNotice(null)} className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full backdrop-blur z-10"><X className="w-5 h-5" /></button>
                      
                      {(selectedNotice.full_title_position === 'on' || selectedNotice.full_title_position === 'inside') && (
                        <h2 className={`absolute left-4 text-2xl sm:text-3xl font-black text-white drop-shadow-lg z-10 ${selectedNotice.full_title_position === 'on' ? 'top-4' : 'bottom-4'}`}>
                          {selectedNotice.title}
                        </h2>
                      )}
                    </div>
                  ) : (
                    <div className="p-5 pb-0 flex justify-between items-start">
                      <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{selectedNotice.title}</h2>
                      <button onClick={() => setSelectedNotice(null)} className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full"><X className="w-5 h-5" /></button>
                    </div>
                  )}
                  
                  <div className="p-5 space-y-4 bg-white dark:bg-gray-800">
                    {(!fullImg || selectedNotice.full_title_position === 'under') && (
                      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">{selectedNotice.title}</h2>
                    )}

                    <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{fullDesc}</p>
                    
                    {selectedNotice.button_position === 'under' && hasButtons && (
                      <div className="space-y-2 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                        {selectedNotice.buttons.map((btn, i) => (
                          <a key={i} href={btn.link} target="_blank" rel="noreferrer" className="block">
                            <button className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition shadow-lg bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:shadow-xl">
                              {btn.icon && <img src={btn.icon} className="w-5 h-5 rounded-full object-cover" />}
                              {btn.name || 'Click Here'}
                              {!btn.icon && <ExternalLink className="w-4 h-4" />}
                            </button>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  {selectedNotice.button_position === 'inside' && hasButtons && (
                    <div className="absolute bottom-4 left-4 right-4 z-10 space-y-2">
                      {selectedNotice.buttons.map((btn, i) => (
                        <a key={i} href={btn.link} target="_blank" rel="noreferrer" className="block">
                          <button className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition shadow-lg bg-white/90 text-purple-800 backdrop-blur-md">
                            {btn.icon && <img src={btn.icon} className="w-5 h-5 rounded-full object-cover" />}
                            {btn.name || 'Click Here'}
                          </button>
                        </a>
                      ))}
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        )}
      </Modal>
    </div>
  );
};
export default Home;
