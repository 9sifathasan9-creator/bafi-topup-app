import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ArrowDownLeft, ArrowUpRight, ArrowRightLeft, Send, Copy, Check } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../hooks/useAuth';
import { formatBDT } from '../../utils/formatters';
import { supabase, doCopy } from '../../supabaseClient';
import Card from '../ui/Card';
import TransferModal from './TransferModal';

const WalletCard = ({ balance = 0, onRecharge, onWithdraw, transactions = [], orders = [] }) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [transferOpen, setTransferOpen] = useState(false);
  const [uniqueId, setUniqueId] = useState('');
  const [copied, setCopied] = useState(false);
  
  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Player';
  
  // ইউনিক আইডি ফেচ করা
  useEffect(() => {
    const fetchId = async () => {
      if (!user?.id) return;
      const { data } = await supabase.from('profiles').select('unique_id').eq('id', user.id).single();
      if (data?.unique_id) setUniqueId(data.unique_id);
    };
    fetchId();
  }, [user]);

  const handleCopyId = () => {
    doCopy(uniqueId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const stats = React.useMemo(() => {
    if (!transactions || !Array.isArray(transactions)) return { weeklyDeposit: 0, weeklySpent: 0, weeklyOrders: 0 };
    const sevenDaysAgo = new Date(); sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    let weeklyDeposit = 0;
    let weeklySpent = 0;
    let weeklyOrders = 0;

    transactions.forEach(tx => {
      const txDate = new Date(tx.created_at);
      if (txDate >= sevenDaysAgo) {
        if (tx.type === 'deposit' && tx.status === 'completed') weeklyDeposit += Number(tx.amount);
        if (tx.type === 'purchase' && tx.status === 'completed') { weeklySpent += Math.abs(Number(tx.amount)); weeklyOrders++; }
        if (tx.type === 'transfer_out' && tx.status === 'completed') weeklySpent += Math.abs(Number(tx.amount));
      }
    });
    return { weeklyDeposit, weeklySpent, weeklyOrders };
  }, [transactions]);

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
              
              {/* ইউনিক আইডি এবং কপি বাটন */}
              <div className="flex items-center gap-1.5 bg-black/40 px-2.5 py-1 rounded-lg border border-white/10 w-max mt-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">BAFI ID:</span>
                <span className="text-[12px] font-mono text-white tracking-widest">{uniqueId || '...'}</span>
                {uniqueId && (
                  <button onClick={handleCopyId} className="ml-1 text-gray-400 hover:text-white transition p-0.5">
                    {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-2">
            <button onClick={onRecharge} className="flex flex-col items-center justify-center gap-1 p-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-[11px] font-bold rounded-xl hover:shadow-lg transition">
              <Plus className="w-4 h-4" /> Add
            </button>
            <button onClick={onWithdraw} className="flex flex-col items-center justify-center gap-1 p-2 bg-white/10 text-white border border-white/20 text-[11px] font-bold rounded-xl hover:bg-white/20 transition">
              <ArrowRightLeft className="w-4 h-4" /> Withdraw
            </button>
            <button onClick={() => setTransferOpen(true)} className="flex flex-col items-center justify-center gap-1 p-2 bg-white/10 text-white border border-white/20 text-[11px] font-bold rounded-xl hover:bg-white/20 transition">
              <Send className="w-4 h-4" /> Transfer
            </button>
          </div>
        </div>
      </Card>

      {/* ৭ দিনের স্ট্যাটস (এখন ক্লিকেবল) */}
      <div className="grid grid-cols-3 gap-3">
        <Link to="/orders" className="block">
          <Card variant="gaming" padding="sm" className="flex flex-col items-center justify-center text-center py-4 bg-white dark:bg-gray-800/80 hover:border-purple-500 transition cursor-pointer h-full">
            <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-2">
              <ArrowDownLeft className="w-4 h-4 text-green-600" />
            </div>
            <p className="text-sm sm:text-lg font-black text-gray-800 dark:text-white leading-none mb-1">{formatBDT(stats.weeklyDeposit)}</p>
            <p className="text-[9px] sm:text-[10px] font-medium text-gray-500">7D Recharge</p>
          </Card>
        </Link>
        <Link to="/orders" className="block">
          <Card variant="gaming" padding="sm" className="flex flex-col items-center justify-center text-center py-4 bg-white dark:bg-gray-800/80 hover:border-purple-500 transition cursor-pointer h-full">
            <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-2">
              <ArrowUpRight className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-sm sm:text-lg font-black text-gray-800 dark:text-white leading-none mb-1">{stats.weeklyOrders}</p>
            <p className="text-[9px] sm:text-[10px] font-medium text-gray-500">7D Orders</p>
          </Card>
        </Link>
        <Link to="/orders" className="block">
          <Card variant="gaming" padding="sm" className="flex flex-col items-center justify-center text-center py-4 bg-white dark:bg-gray-800/80 hover:border-purple-500 transition cursor-pointer h-full">
            <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-2">
              <ArrowUpRight className="w-4 h-4 text-purple-600" />
            </div>
            <p className="text-sm sm:text-lg font-black text-gray-800 dark:text-white leading-none mb-1">{formatBDT(stats.weeklySpent)}</p>
            <p className="text-[9px] sm:text-[10px] font-medium text-gray-500">7D Spent</p>
          </Card>
        </Link>
      </div>

      <TransferModal isOpen={transferOpen} onClose={() => setTransferOpen(false)} />
    </div>
  );
};
export default WalletCard;
