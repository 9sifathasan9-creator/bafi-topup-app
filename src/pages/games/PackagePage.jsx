import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Globe } from 'lucide-react';
import { supabase } from '../../supabaseClient';
import StepIndicator from '../../components/common/StepIndicator';
import { formatBDT } from '../../utils/formatters';
import Modal from '../../components/ui/Modal';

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
      setLoading(true);
      const { data: pkgData } = await supabase.from('game_packages').select('*').eq('category_id', catId);
      const { data: gameData } = await supabase.from('games').select('regions').eq('id', id).single();
      
      setPackages(pkgData || []);
      setGame(gameData);
      
      const savedRegion = localStorage.getItem(`region_${id}`);
      const availableRegions = (gameData?.regions || []).map(r => typeof r === 'string' ? { name: r, image_url: '' } : r);
      
      if (savedRegion && availableRegions.some(r => r.name === savedRegion)) {
        setRegion(savedRegion);
      } else if (availableRegions.length > 0) {
        setShowRegionModal(true);
      }
      
      setLoading(false);
    };
    fetchData();
  }, [catId, id]);

  const handleSelectRegion = (rName) => {
    setRegion(rName);
    localStorage.setItem(`region_${id}`, rName);
    setShowRegionModal(false);
  };

  const handleContinue = () => {
    if (!selectedPkg) return;
    navigate('/checkout', { state: { gameId: id, packageData: selectedPkg, region } });
  };

  // রিজিওন ফিল্টার
  const filteredPackages = packages.filter(pkg => (pkg.region || 'Global') === region);
  
  // মডালের জন্য রিজিওন লিস্ট
  const availableRegions = (game?.regions || []).map(r => typeof r === 'string' ? { name: r, image_url: '' } : r);
  if (availableRegions.length === 0) availableRegions.push({ name: 'Global', image_url: '' });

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
          
          {availableRegions.length > 0 && (
            <button 
              onClick={() => setShowRegionModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold text-gray-700 dark:text-gray-300 shadow-sm hover:bg-gray-50 transition"
            >
              <Globe className="w-3.5 h-3.5 text-purple-500" />
              {region || 'Select Region'}
            </button>
          )}
        </div>

        {loading ? (
          <p className="text-center text-gray-500 py-10">Loading packages...</p> 
        ) : filteredPackages.length === 0 ? (
          <div className="text-center py-10 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <p className="text-gray-500 mb-2">No packages found for this region.</p>
            <button onClick={() => setShowRegionModal(true)} className="text-purple-600 font-bold text-sm hover:underline">Change Region</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {filteredPackages.map((pkg) => (
              <div key={pkg.id} onClick={() => setSelectedPkg(pkg)} className="block group cursor-pointer">
                <div className={`relative aspect-[3/4] rounded-2xl overflow-hidden border-2 shadow-lg bg-gray-900 transition-all ${selectedPkg?.id === pkg.id ? 'border-purple-500 ring-2 ring-purple-500/50' : 'border-white/10'}`}>
                  {pkg.image_url ? (
                    <img src={pkg.image_url} alt={pkg.name} className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-900/60 to-gray-900 flex items-center justify-center"><span className="text-4xl opacity-50">💎</span></div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f17] via-[#0f0f17]/40 to-transparent"></div>
                  
                  {selectedPkg?.id === pkg.id && (
                    <div className="absolute top-2 right-2 bg-purple-600 rounded-full z-10"><CheckCircle className="w-5 h-5 text-white" /></div>
                  )}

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

      {/* Region Select Modal (ছবিসহ) */}
      <Modal isOpen={showRegionModal} onClose={() => region && setShowRegionModal(false)} title="Select Your Region" showCloseButton={!!region}>
        <div className="space-y-3">
          <p className="text-sm text-gray-500 mb-4">Please select your game region to view the available packages.</p>
          {availableRegions.map((r, i) => (
            <button 
              key={i} 
              onClick={() => handleSelectRegion(r.name)}
              className={`w-full flex items-center gap-4 p-3 rounded-xl border-2 transition ${region === r.name ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-purple-300'}`}
            >
              <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden flex-shrink-0">
                {r.image_url ? <img src={r.image_url} className="w-full h-full object-cover" /> : <Globe className="w-6 h-6 m-3 text-gray-400" />}
              </div>
              <span className={`font-bold text-sm ${region === r.name ? 'text-purple-700 dark:text-purple-300' : 'text-gray-800 dark:text-white'}`}>{r.name}</span>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
};
export default PackagePage;
