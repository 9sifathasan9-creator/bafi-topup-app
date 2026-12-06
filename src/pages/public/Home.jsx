import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Megaphone, X, ExternalLink, Clock } from 'lucide-react';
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
  const [timeLeft, setTimeLeft] = useState('');

  const touchStartX = useRef(null); const touchEndX = useRef(null);

  useEffect(() => {
    const fetchNotices = async () => {
      const { data, error } = await supabase.from('notices').select('*').order('created_at', { ascending: false }).limit(5);
      if (!error && data) setNotices(data);
    };
    fetchNotices();

    const subscription = supabase.channel('public:notices')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notices' }, () => fetchNotices())
      .subscribe();

    return () => { supabase.removeChannel(subscription); };
  }, []);

  // Timer Logic
  useEffect(() => {
    if (!selectedNotice || !selectedNotice.show_timer || !selectedNotice.expires_at) return;
    
    const updateTimer = () => {
      const diff = new Date(selectedNotice.expires_at).getTime() - Date.now();
      if (diff <= 0) { setTimeLeft('Ended'); return; }
      
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      
      setTimeLeft(`Ends in: ${days}d ${hours}h ${mins}m`);
    };
    
    updateTimer();
    const interval = setInterval(updateTimer, 60000);
    return () => clearInterval(interval);
  }, [selectedNotice]);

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

          {/* Banner Section (Size Restored) */}
          {notices.length > 0 && (
            <div className="w-full max-w-3xl mx-auto mb-6 mt-2 relative">
              <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 shadow-xl touch-pan-y relative bg-black" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
                <div className="flex transition-transform duration-500 ease-in-out h-full" style={{ transform: `translateX(-${currentNotice * 100}%)` }}>
                  {notices.map((notice) => {
                    const imgUrl = notice.banner_image || notice.image_url;
                    return (
                      <div key={notice.id} onClick={() => setSelectedNotice(notice)} className="w-full flex-shrink-0 cursor-pointer relative flex items-center justify-center bg-black">
                        {imgUrl ? (
                          <img src={imgUrl} alt="Notice" className="w-full max-h-[200px] sm:max-h-[220px] object-contain" />
                        ) : (
                          <div className="w-full h-[200px] bg-gradient-to-br from-purple-900 to-indigo-900 flex items-center justify-center"><Megaphone className="w-12 h-12 text-white/20" /></div>
                        )}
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

      {/* Details Modal with Dragged Buttons */}
      <Modal isOpen={!!selectedNotice} onClose={() => setSelectedNotice(null)} title="" size="lg" showCloseButton={false} className="bg-transparent shadow-none border-none">
        {selectedNotice && (
          <div className="relative -m-5 flex justify-center items-center min-h-[50vh] bg-black/95 rounded-2xl overflow-hidden">
            {(() => {
              const fullImg = selectedNotice.full_details_image || selectedNotice.banner_image || selectedNotice.image_url;
              const hasButtons = selectedNotice.buttons && selectedNotice.buttons.length > 0;
              
              // গ্লোবাল বাটন সাইজ স্কেল
              const globalScale = selectedNotice.button_size || 1.0;

              return (
                <>
                  {fullImg ? (
                    <div className="relative w-full flex justify-center items-center">
                      <img src={fullImg} alt="Banner" className="w-full max-h-[85vh] object-contain pointer-events-none" />
                      
                      {/* Overlay Dragged Buttons */}
                      {hasButtons && selectedNotice.buttons.map((btn, i) => (
                        <a 
                          key={i} 
                          href={btn.link} 
                          target="_blank" 
                          rel="noreferrer" 
                          style={{ 
                            position: 'absolute', 
                            left: `${btn.x || 50}%`, 
                            top: `${btn.y || 50}%`, 
                            transform: `translate(-50%, -50%) scale(${globalScale})`,
                            zIndex: 20
                          }}
                        >
                          <button className="flex items-center justify-center gap-2 rounded-xl shadow-2xl transition hover:scale-105 bg-white text-gray-900 px-6 py-2.5 text-sm font-bold border-2 border-transparent">
                            {btn.icon && <img src={btn.icon} className="w-5 h-5 rounded-full object-cover" />}
                            {btn.name || 'Click Here'}
                          </button>
                        </a>
                      ))}
                    </div>
                  ) : null}
                  
                  <button onClick={() => setSelectedNotice(null)} className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full backdrop-blur z-30 hover:bg-black/70"><X className="w-6 h-6" /></button>
                  
                  {/* Timer */}
                  {selectedNotice.show_timer && (
                    <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-white px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-2 z-20">
                      <Clock className="w-4 h-4 text-red-400" />
                      {timeLeft}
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
