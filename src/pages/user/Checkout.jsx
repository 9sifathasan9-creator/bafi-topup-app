import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, User, FolderOpen } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useWallet } from '../../hooks/useWallet';
import { useNotifications } from '../../hooks/useNotifications';
import { supabase } from '../../supabaseClient';
import { formatBDT } from '../../utils/formatters';
import { ROUTES } from '../../utils/constants';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import VerifyPinModal from '../../components/common/VerifyPinModal';
import StepIndicator from '../../components/common/StepIndicator';
import Modal from '../../components/ui/Modal';

const Checkout = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const { balance, refresh: refreshWallet } = useWallet();
  const { notifySuccess, notifyError } = useNotifications();
  
  const [processing, setProcessing] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [playerId, setPlayerId] = useState('');
  const [savedUids, setSavedUids] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showManagerModal, setShowManagerModal] = useState(false);
  
  const suggestionRef = useRef(null);
  const { gameId, packageData } = location.state || {};

  // ক্লিক আউটসাইড হ্যান্ডলার
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (suggestionRef.current && !suggestionRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // সেভ করা UID লোড করা
  useEffect(() => {
    const fetchUids = async () => {
      if (!gameId) return;
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('saved_uids').select('*').eq('user_id', user.id).eq('game_id', gameId);
      setSavedUids(data || []);
    };
    fetchUids();
  }, [gameId]);

  useEffect(() => {
    if (!gameId || !packageData) navigate('/games');
  }, [gameId, packageData, navigate]);

  const handlePlaceOrder = () => {
    if (!playerId.trim()) { notifyError('Please enter your Player ID'); return; }
    if (balance < packageData.price) { notifyError('Insufficient wallet balance'); return; }
    setShowPin(true);
  };

  const executeOrder = async () => {
    setShowPin(false);
    setProcessing(true);
    await new Promise(r => setTimeout(r, 1500));

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not found');

      const { data: gameData } = await supabase.from('games').select('name').eq('id', gameId).single();
      const gameName = gameData?.name || 'Game';

      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          game_id: gameId,
          game_name: gameName,
          player_id: playerId.trim(),
          amount: packageData.price,
          quantity: 1,
          payment_method: 'wallet',
          status: 'pending',
          notes: packageData.name
        })
        .select().single();

      if (orderError) throw new Error(`Order Error: ${orderError.message}`);

      // UID অটো-সেভ
      await supabase.from('saved_uids').upsert({
        user_id: user.id, game_id: gameId, game_name: gameName, player_uid: playerId.trim()
      }, { onConflict: 'user_id, game_id, player_uid' });

      await refreshWallet();
      notifySuccess(t('orderPlacedPending') || 'Order placed! Waiting for admin approval.');
      navigate(ROUTES.ORDERS);

    } catch (err) {
      console.error('Checkout Error:', err);
      notifyError(err.message || 'Failed to create order');
    } finally {
      setProcessing(false);
    }
  };

  // টাইপ করার সময় সাজেশন ফিল্টার
  const filteredUids = playerId.trim() 
    ? savedUids.filter(u => u.player_uid.toLowerCase().includes(playerId.toLowerCase()))
    : savedUids;

  if (!packageData) return null;

  return (
    <div className="min-h-screen px-4 py-6 bg-[#f3f4f6] dark:bg-gray-900">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between mb-5">
          <button onClick={() => navigate(-1)} className="text-slate-700 dark:text-white/80 hover:text-purple-600 text-sm inline-flex items-center gap-2 font-medium">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <StepIndicator currentStep={4} />
        </div>

        <h1 className="text-2xl font-black text-slate-800 dark:text-white mb-5">Payment</h1>

        <Card variant="gaming" padding="md" className="mb-20 relative">
          <div className="flex justify-between items-center mb-2">
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">Player ID / UID</label>
            <button 
              onClick={() => setShowManagerModal(true)}
              className="text-[10px] text-purple-600 dark:text-purple-400 font-bold flex items-center gap-1 hover:underline"
            >
              <FolderOpen className="w-3 h-3" /> Saved UIDs
            </button>
          </div>
          
          <div className="relative" ref={suggestionRef}>
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              value={playerId} 
              onChange={(e) => { setPlayerId(e.target.value); setShowSuggestions(true); }} 
              onFocus={() => setShowSuggestions(true)}
              placeholder="Enter your game ID" 
              className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm text-gray-800 dark:text-white" 
            />
            
            {/* Autocomplete Dropdown */}
            {showSuggestions && filteredUids.length > 0 && (
              <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                {filteredUids.slice(0, 4).map((uid) => (
                  <div 
                    key={uid.id} 
                    onClick={() => { setPlayerId(uid.player_uid); setShowSuggestions(false); }}
                    className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm text-gray-800 dark:text-white border-b border-gray-100 dark:border-gray-700 last:border-0 flex justify-between items-center"
                  >
                    <span>{uid.player_uid}</span>
                    <span className="text-[10px] text-gray-400 truncate max-w-[80px]">{uid.game_name}</span>
                  </div>
                ))}
                {filteredUids.length > 4 && (
                  <div onClick={() => setShowManagerModal(true)} className="px-4 py-2 text-center text-xs font-bold text-purple-600 bg-gray-50 dark:bg-gray-900 cursor-pointer hover:bg-gray-100">
                    See more...
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>

        <Card variant="gaming" padding="md" className="mb-4">
          <h3 className="text-sm font-bold mb-3">Order Summary</h3>
          <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
            <span className="text-sm text-gray-600 dark:text-gray-400">{packageData.name}</span>
            <span className="font-bold text-purple-600">{formatBDT(packageData.price)}</span>
          </div>
          <div className="flex justify-between items-center py-3">
            <span className="font-bold">Total</span>
            <span className="text-xl font-black text-purple-600">{formatBDT(packageData.price)}</span>
          </div>
        </Card>

        <Card variant="gaming" padding="md" className="mb-6">
          <label className="flex items-center gap-3 p-3 border border-purple-500/30 rounded-lg bg-purple-50 dark:bg-purple-900/20">
            <ShieldCheck className="w-5 h-5 text-purple-600" />
            <div>
              <p className="text-sm font-bold">Pay from Wallet</p>
              <p className="text-xs text-purple-600">Available: {formatBDT(balance)}</p>
              <p className="text-[10px] text-gray-500 mt-1">*Balance will be deducted after admin approval.</p>
            </div>
          </label>
        </Card>

        <Button variant="primary" size="lg" onClick={handlePlaceOrder} loading={processing} disabled={balance < packageData.price || !playerId} fullWidth>
          {processing ? 'Processing...' : 'Continue to Pay'}
        </Button>
      </div>

      <VerifyPinModal isOpen={showPin} onClose={() => setShowPin(false)} onSuccess={executeOrder} actionText="complete payment" />

      {/* Saved UIDs Modal */}
      <Modal isOpen={showManagerModal} onClose={() => setShowManagerModal(false)} title="Saved UIDs">
        <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
          {savedUids.length === 0 ? (
            <p className="text-center text-gray-500 py-4">No UIDs saved for this game.</p>
          ) : (
            savedUids.map(uid => (
              <div key={uid.id} onClick={() => { setPlayerId(uid.player_uid); setShowManagerModal(false); }} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition flex justify-between items-center">
                <span className="font-mono text-sm text-gray-800 dark:text-white">{uid.player_uid}</span>
                <span className="text-xs text-purple-600 font-bold">Use</span>
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
};
export default Checkout;
