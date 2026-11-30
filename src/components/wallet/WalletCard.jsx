import React, { useState, useEffect } from 'react';
import { Plus, ArrowDownLeft, ArrowUpRight, ArrowRightLeft } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../supabaseClient';
import { formatBDT } from '../../utils/formatters';
import Card from '../ui/Card';

const WalletCard = ({ balance = 0, onRecharge, onWithdraw }) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Player';
  
  const [weeklyStats, setWeeklyStats] = useState({ 
    weekly_deposit: 0, 
    weekly_orders: 0, 
    weekly_spent: 0 
  });
  const [loading, setLoading] = useState(true);

  // RPC কল করে গত ৭ দিনের ডাটা আনা
  useEffect(() => {
    const fetchWeeklyStats = async () => {
      if (!user?.id) return;
      setLoading(true);
      const { data, error } = await supabase.rpc('get_weekly_stats', { p_user_id: user.id });
      if (!error && data && data.length > 0) {
        setWeeklyStats(data[0]);
      }
      setLoading(false);
    };
    fetchWeeklyStats();
  }, [user]);

  return (
    <div className="space-y-4">
      <Card variant="gaming" padding="none" className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-900/90 to-slate-900/90 dark:from-purple-900/40 dark:to-gray-900 border border-purple-500/20 shadow-2xl">
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl"></div>
        <div className="p-5 relative z-10">
          <p className="text-xs font-bold text-purple-300 dark:text-purple-400 uppercase tracking-widest mb-1">{t('availableBalance') || 'Available Balance'}</p>
          <div className="flex items-baseline gap-2 mb-6">
            <h2 className="text-5xl font-black text-white tracking-tight">{Number(balance).toFixed(2)}</h2>
            <span className="text-sm font-bold text-purple-400">BDT</span>
          </div>
          
          <div className="flex items-center justify-between mt-6 mb-4">
            <div>
              <p className="text-sm font-bold text-white mb-1">{userName}</p>
              <p className="text-[10px] text-gray-400">ID: {user?.id?.slice(0, 8)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-2">
            <button onClick={onRecharge} className="flex items-center justify-center gap-1.5 px-3 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-bold rounded-xl hover:shadow-lg shadow-purple-500/30 transition active:scale-95">
              <Plus className="w-4 h-4" />
              {t('addMoney') || 'Add Money'}
            </button>
            <button onClick={onWithdraw} className="flex items-center justify-center gap-1.5 px-3 py-2.5 bg-white/10 text-white border border-white/20 text-sm font-bold rounded-xl hover:bg-white/20 transition active:scale-95">
              <ArrowRightLeft className="w-4 h-4" />
              {t('withdraw') || 'Withdraw'}
            </button>
          </div>
        </div>
      </Card>

      {/* গত ৭ দিনের স্ট্যাটস (RPC থেকে আসছে) */}
      <div className="grid grid-cols-3 gap-3">
        <Card variant="gaming" padding="sm" className="flex flex-col items-center justify-center text-center py-4 bg-white dark:bg-gray-800/80 border-gray-100 dark:border-gray-700">
          <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-2">
            <ArrowDownLeft className="w-4 h-4 text-green-600 dark:text-green-400" />
          </div>
          <p className="text-sm sm:text-lg font-black text-gray-800 dark:text-white leading-none mb-1">
            {loading ? '...' : formatBDT(weeklyStats.weekly_deposit)}
          </p>
          <p className="text-[9px] sm:text-[10px] font-medium text-gray-500 dark:text-gray-400">7D Recharge</p>
        </Card>
        <Card variant="gaming" padding="sm" className="flex flex-col items-center justify-center text-center py-4 bg-white dark:bg-gray-800/80 border-gray-100 dark:border-gray-700">
          <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-2">
            <ArrowUpRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <p className="text-sm sm:text-lg font-black text-gray-800 dark:text-white leading-none mb-1">
            {loading ? '...' : weeklyStats.weekly_orders}
          </p>
          <p className="text-[9px] sm:text-[10px] font-medium text-gray-500 dark:text-gray-400">7D Orders</p>
        </Card>
        <Card variant="gaming" padding="sm" className="flex flex-col items-center justify-center text-center py-4 bg-white dark:bg-gray-800/80 border-gray-100 dark:border-gray-700">
          <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-2">
            <ArrowUpRight className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
          <p className="text-sm sm:text-lg font-black text-gray-800 dark:text-white leading-none mb-1">
            {loading ? '...' : formatBDT(weeklyStats.weekly_spent)}
          </p>
          <p className="text-[9px] sm:text-[10px] font-medium text-gray-500 dark:text-gray-400">7D Spent</p>
        </Card>
      </div>
    </div>
  );
};

export default WalletCard;
