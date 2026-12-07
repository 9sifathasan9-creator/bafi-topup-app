import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Globe } from 'lucide-react';
import { supabase } from '../../supabaseClient';
import StepIndicator from '../../components/common/StepIndicator';
import { formatBDT } from '../../utils/formatters';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';

const PackagePage = () => {
  const { id, catId } = useParams();
  const navigate = useNavigate();
  const [packages, setPackages] = useState([]);
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [region, setRegion] = useState(null);
  const [showRegionModal, setShowRegionModal] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const { data: pkgData } = await supabase.from('game_packages').select('*').eq('category_id', catId);
      const { data: gameData } = await supabase.from('games').select('regions').eq('id', id).single();
      
      setPackages(pkgData || []);
      setGame(gameData);
      
      if (gameData?.regions && gameData.regions.length > 0) {
        const savedRegion = localStorage.getItem(`region_${id}`);
        if (savedRegion && gameData.regions.includes(savedRegion)) {
          setRegion(savedRegion);
        } else {
          setShowRegionModal(true);
        }
      }
      setLoading(false);
    };
    fetchData();
  }, [catId, id]);

  const handleSelectRegion = (r) => {
    setRegion(r);
    localStorage.setItem(`region_${id}`, r);
    setShowRegionModal(false);
  };

  const handleContinue = () => {
    if (!selectedPkg) return;
    navigate('/checkout', { state: { gameId: id, packageData: selectedPkg, region } });
  };

  return (
    <div className="min-h-screen px-4 py-6 bg-[#f3f4f6] dark:bg-gray-900 pb-24 relative">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-5">
          <button onClick={() => navigate(-1)} className="text-slate-700 dark:text-white/80 hover:text-purple-600 text-sm inline-flex items-center gap-2 font-medium">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <StepIndicator currentStep={3} />
        </div>

        <div className="flex justify-between items-end mb-6">
          <div>
            <h1 className="text-2xl font-black text-slate-800 dark:text-white mb-1">Select Package</h1>
            <p className="text-sm text-slate-500">Step 3: Choose Amount</p>
          </div>
          
          {/* Region Select Button */}
          {game?.regions && game.regions.length > 0 && (
            <button 
              onClick={() => setShowRegionModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold text-gray-700 dark:text-gray-300 shadow-sm"
            >
              <Globe className="w-3.5 h-3.5 text-purple-500" />
              {region || 'Select Region'}
            </button>
          )}
        </div>

        {loading ? <p className="text-center text-gray-500">Loading...</p> : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {packages.map((pkg) => (
              <div key={pkg.id} onClick={() => setSelectedPkg(pkg)} className="block group cursor-pointer">
                <div className={`relative aspect-[3/4] rounded-2xl overflow-hidden border-2 shadow-lg bg-gray-900 transition-all ${selectedPkg?.id === pkg.id ? 'border-purple-500 ring-2 ring-purple-500/50' : 'border-white/10'}`}>
                  {pkg.image_url ? (
                    <img src={pkg.image_url} alt={pkg.name} className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-900/60 to-gray-900 flex items-center justify-center"><span className="text-4xl opacity-50">💎</span></div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f17] via-[#0f0f17]/40 to-transparent"></div>
                  {selectedPkg?.id === pkg.id && <div className="absolute top-2 right-2 bg-purple-600 rounded-full z-10"><CheckCircle className="w-5 h-5 text-white" /></div>}
                  <div className="absolute bottom-0 left-0 right-0 p-3 z-10">
                    <span className="text-xl font-black text-white leading-none mb-1 block">{pkg.amount}</span>
                    <p className="text-[10px] text-gray-300 font-medium truncate mb-1">{pkg.name}</p>
                    <p className="text-sm font-bold text-purple-400">{formatBDT(pkg.price)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedPkg && (
        <div className="fixed bottom-0 inset-x-0 p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-2xl animate-slide-up z-50">
          <div className="max-w-3xl mx-auto">
            <button onClick={handleContinue} className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition">
              Continue with {selectedPkg.name} - {formatBDT(selectedPkg.price)}
            </button>
          </div>
        </div>
      )}

      {/* Region Modal */}
      <Modal isOpen={showRegionModal} onClose={() => region && setShowRegionModal(false)} title="Select Your Region" showCloseButton={!!region}>
        <div className="space-y-3">
          <p className="text-sm text-gray-500 mb-4">Please select your game region to proceed with the top-up.</p>
          {game?.regions?.map((r, i) => (
            <button 
              key={i} 
              onClick={() => handleSelectRegion(r)}
              className={`w-full py-3 px-4 rounded-xl border-2 font-bold text-sm text-left transition ${region === r ? 'border-purple-500 bg-purple-50 text-purple-700' : 'border-gray-200 text-gray-700 hover:border-purple-300'}`}
            >
              {r}
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
};
export default PackagePage;
