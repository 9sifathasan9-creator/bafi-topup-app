import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, LogIn, TrendingUp, Shield, Image as ImageIcon, ArrowDownLeft, ArrowUpRight, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../hooks/useAuth';
import { useWallet } from '../../hooks/useWallet';
import { useOrders } from '../../hooks/useOrders';
import { useNotifications } from '../../hooks/useNotifications';
import { supabase } from '../../supabaseClient';
import { formatBDT, formatDateTime } from '../../utils/formatters';
import { ROUTES } from '../../utils/constants';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import SavedUidsManager from '../../components/profile/SavedUidsManager';
import LiveOrderTracker from '../../components/profile/LiveOrderTracker';
import OrderStatus from '../../components/orders/OrderStatus';

const UserProfile = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { transactions = [] } = useWallet();
  const { notifySuccess, notifyError } = useNotifications();
  
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  
  const galleryInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [weeklyStats, setWeeklyStats] = useState({ weekly_deposit: 0, weekly_orders: 0, weekly_spent: 0 });
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.id) return;
      const { data } = await supabase.from('profiles').select('avatar_url').eq('id', user.id).single();
      if (data?.avatar_url) setAvatarUrl(data.avatar_url);
    };

    const fetchWeeklyStats = async () => {
      if (!user?.id) return;
      setStatsLoading(true);
      const { data, error } = await supabase.rpc('get_weekly_stats', { p_user_id: user.id });
      if (!error && data && data.length > 0) setWeeklyStats(data[0]);
      setStatsLoading(false);
    };

    if (isAuthenticated) {
      fetchProfile();
      fetchWeeklyStats();
    }
  }, [user, isAuthenticated]);

  const userName = isAuthenticated ? (user?.user_metadata?.full_name || user?.email?.split('@')[0]) : 'Guest Player';
  const memberSince = user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Oct 2026';
  const recentTransactions = transactions.slice(0, 3);

  const handleAvatarUpload = async (event) => {
    try {
      setUploading(true);
      setShowAvatarModal(false); // মডাল বন্ধ করা
      
      if (!event.target.files || event.target.files.length === 0) throw new Error('No image selected.');
      
      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}-${Date.now()}.${fileExt}`;

      let { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file);
      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      const { error: updateError } = await supabase.from('profiles').update({ avatar_url: data.publicUrl }).eq('id', user.id);
      if (updateError) throw updateError;

      setAvatarUrl(data.publicUrl);
      notifySuccess('Profile picture updated!');
    } catch (error) {
      notifyError(error.message);
    } finally {
      setUploading(false);
      // ইনপুট ফিল্ড রিসেট করা যাতে পরবর্তীবার একই ছবি দিলেও কাজ করে
      if(galleryInputRef.current) galleryInputRef.current.value = '';
      if(cameraInputRef.current) cameraInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen px-4 py-6 bg-[#f3f4f6] dark:bg-gray-900">
      <div className="max-w-3xl mx-auto space-y-4">
        
        {/* Back Button */}
        <button onClick={() => navigate(-1)} className="text-slate-700 dark:text-white/80 hover:text-purple-600 text-sm inline-flex items-center gap-2 font-medium mb-2">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <h1 className="text-3xl font-black text-slate-800 dark:text-white mb-4">Account</h1>

        <Card variant="gaming" padding="lg" className="text-center relative bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="relative w-24 h-24 mx-auto mb-3">
            <div className="w-full h-full rounded-full border-4 border-purple-100 dark:border-gray-800 overflow-hidden bg-gray-50 dark:bg-gray-800 flex items-center justify-center">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <img src="/icon-192.png" alt="Default" className="w-12 h-12 opacity-50" />
              )}
            </div>
            
            {isAuthenticated && (
              <button 
                onClick={() => setShowAvatarModal(true)}
                disabled={uploading}
                className="absolute bottom-0 right-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center border-2 border-white dark:border-gray-900 shadow-md hover:bg-purple-700 transition"
              >
                <Camera className="w-4 h-4" />
              </button>
            )}
          </div>
          
          <h2 className="text-xl font-black text-gray-800 dark:text-white">{userName}</h2>
          
          {isAuthenticated ? (
            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-full text-xs font-bold">
              <Shield className="w-3 h-3" /> Member since {memberSince}
            </div>
          ) : (
            <div className="mt-2">
              <p className="text-xs text-gray-500 mb-3">Sign in to sync your profile</p>
              <Button variant="primary" size="sm" leftIcon={LogIn} onClick={() => navigate(ROUTES.LOGIN)}>Sign In Now</Button>
            </div>
          )}
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <Card variant="gaming" padding="sm" className="flex flex-col items-center justify-center text-center py-4 bg-white dark:bg-gray-800/80 border-gray-100 dark:border-gray-700">
            <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-2"><ArrowDownLeft className="w-4 h-4 text-green-600" /></div>
            <p className="text-sm sm:text-lg font-black text-gray-800 dark:text-white leading-none mb-1">{statsLoading ? '...' : formatBDT(weeklyStats.weekly_deposit)}</p>
            <p className="text-[9px] sm:text-[10px] font-medium text-gray-500">7D Recharge</p>
          </Card>
          <Card variant="gaming" padding="sm" className="flex flex-col items-center justify-center text-center py-4 bg-white dark:bg-gray-800/80 border-gray-100 dark:border-gray-700">
            <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-2"><ArrowUpRight className="w-4 h-4 text-blue-600" /></div>
            <p className="text-sm sm:text-lg font-black text-gray-800 dark:text-white leading-none mb-1">{statsLoading ? '...' : weeklyStats.weekly_orders}</p>
            <p className="text-[9px] sm:text-[10px] font-medium text-gray-500">7D Orders</p>
          </Card>
          <Card variant="gaming" padding="sm" className="flex flex-col items-center justify-center text-center py-4 bg-white dark:bg-gray-800/80 border-gray-100 dark:border-gray-700">
            <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-2"><ArrowUpRight className="w-4 h-4 text-purple-600" /></div>
            <p className="text-sm sm:text-lg font-black text-gray-800 dark:text-white leading-none mb-1">{statsLoading ? '...' : formatBDT(weeklyStats.weekly_spent)}</p>
            <p className="text-[9px] sm:text-[10px] font-medium text-gray-500">7D Spent</p>
          </Card>
        </div>

        <LiveOrderTracker />
        <SavedUidsManager />

        <Card variant="gaming" padding="md" className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center"><TrendingUp className="w-4 h-4 text-yellow-600" /></div>
              <h3 className="text-sm font-bold text-gray-800 dark:text-white">Transactions</h3>
            </div>
            <button onClick={() => navigate(ROUTES.ORDERS)} className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline">View All</button>
          </div>
          
          <div className="space-y-3">
            {recentTransactions.length === 0 ? (
              <p className="text-xs text-center text-gray-500 py-4">No recent transactions.</p>
            ) : (
              recentTransactions.map(tx => (
                <div key={tx.id} className="flex items-center justify-between pb-3 border-b border-gray-50 dark:border-gray-800 last:border-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <img src="/icon-192.png" alt="Logo" className="w-8 h-8 rounded-md object-cover" />
                    <div>
                      <p className="text-xs font-bold text-gray-800 dark:text-white font-mono">{tx.id.split('-')[0].toUpperCase()}</p>
                      <p className="text-[10px] text-gray-500">{formatDateTime(tx.created_at)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-gray-800 dark:text-white">{formatBDT(tx.amount)}</p>
                    <OrderStatus status={tx.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

      </div>

      {/* অ্যাভাটার আপলোড অপশন মডাল */}
      <Modal isOpen={showAvatarModal} onClose={() => setShowAvatarModal(false)} title="Choose Profile Picture" size="sm">
        <div className="space-y-4 py-2">
          <button 
            onClick={() => cameraInputRef.current?.click()} 
            className="w-full flex items-center justify-center gap-3 p-4 bg-gray-100 dark:bg-gray-800 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition"
          >
            <Camera className="w-6 h-6 text-purple-600" />
            <span className="font-bold text-gray-800 dark:text-white">Take Photo</span>
          </button>
          
          <button 
            onClick={() => galleryInputRef.current?.click()} 
            className="w-full flex items-center justify-center gap-3 p-4 bg-gray-100 dark:bg-gray-800 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition"
          >
            <ImageIcon className="w-6 h-6 text-blue-600" />
            <span className="font-bold text-gray-800 dark:text-white">Choose from Gallery</span>
          </button>
          
          {uploading && <p className="text-center text-sm text-purple-600 animate-pulse mt-2">Uploading...</p>}
          
          {/* হিডেন ইনপুট ফিল্ড */}
          <input type="file" accept="image/*" capture="environment" ref={cameraInputRef} onChange={handleAvatarUpload} className="hidden" />
          <input type="file" accept="image/*" ref={galleryInputRef} onChange={handleAvatarUpload} className="hidden" />
        </div>
      </Modal>

    </div>
  );
};
export default UserProfile;
