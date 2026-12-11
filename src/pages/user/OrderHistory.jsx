import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Filter, Package, FileText, RotateCw } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useWallet } from '../../hooks/useWallet';
import { supabase } from '../../supabaseClient';
import { ROUTES } from '../../utils/constants';
import TransactionItem from '../../components/wallet/TransactionItem';
import TransactionDetailsModal from '../../components/wallet/TransactionDetailsModal';
import EmptyState from '../../components/common/EmptyState';
import SkeletonLoader from '../../components/common/SkeletonLoader';
import Button from '../../components/ui/Button';
import { useNotifications } from '../../hooks/useNotifications';

const OrderHistory = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { transactions = [], loading } = useWallet();
  const { notifyError } = useNotifications();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(10);
  const [selectedTx, setSelectedTx] = useState(null);
  const [buyingAgain, setBuyingAgain] = useState(false);
  
  const [purchases, setPurchases] = useState([]);

  // purchase_history থেকে ডাটা আনা (Buy Again এর জন্য)
  useEffect(() => {
    const fetchPurchases = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('purchase_history').select('*').eq('user_id', user.id);
      if (data) setPurchases(data);
    };
    fetchPurchases();
  }, []);

  const filters = [
    { id: 'all', label: t('all') || 'All' },
    { id: 'deposit', label: 'Deposit' },
    { id: 'purchase', label: 'Top-up' },
    { id: 'withdrawal', label: 'Withdraw' },
    { id: 'transfer', label: 'Transfer' },
  ];

  const filteredTx = useMemo(() => {
    return transactions.filter((tx) => {
      let matchesStatus = true;
      if (activeFilter !== 'all') {
        if (activeFilter === 'transfer') matchesStatus = (tx.type === 'transfer_in' || tx.type === 'transfer_out');
        else matchesStatus = (tx.type === activeFilter);
      }
      
      let matchesSearch = true;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        matchesSearch = (
          tx.id?.toLowerCase().includes(q) || 
          tx.reference?.toLowerCase().includes(q) || 
          tx.game_name?.toLowerCase().includes(q) ||
          tx.sender_number?.toLowerCase().includes(q)
        );
      }
      return matchesStatus && matchesSearch;
    });
  }, [transactions, activeFilter, searchQuery]);

  const displayedTx = filteredTx.slice(0, visibleCount);

  const handleBuyAgain = async (tx) => {
    setBuyingAgain(true);
    try {
      let pkgId = tx.package_id;
      let gId = tx.game_id;

      // যদি ট্রানজেকশনে package_id না থাকে, purchase_history থেকে খোঁজা
      if (!pkgId || !gId) {
        const purchase = purchases.find(p => p.transaction_id === tx.id);
        if (purchase) {
          pkgId = purchase.package_id;
          gId = purchase.game_id;
        }
      }

      if (!pkgId || !gId) {
        notifyError('Old transaction. Please browse manually.');
        navigate(ROUTES.GAMES);
        return;
      }

      const { data: pkgData, error } = await supabase.from('game_packages').select('*').eq('id', pkgId).single();
      if (error || !pkgData) {
        notifyError('Package no longer exists.');
        navigate(ROUTES.GAMES);
        return;
      }
      
      let region = pkgData.region || 'Global';

      navigate(ROUTES.CHECKOUT, { 
        state: { 
          gameId: gId, 
          packageData: pkgData,
          region: region
        } 
      });

    } catch (err) {
      notifyError('Could not load package.');
      navigate(ROUTES.GAMES);
    } finally {
      setBuyingAgain(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6 bg-[#f3f4f6] dark:bg-gray-900">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6 flex justify-between items-center">
          <div>
            <button onClick={() => navigate(ROUTES.USER_DASHBOARD)} className="text-slate-700 dark:text-white/80 hover:text-purple-600 text-sm inline-flex items-center gap-2 font-medium mb-2">
              <ArrowLeft className="w-4 h-4" /> {t('back') || 'Back'}
            </button>
            <h1 className="text-2xl font-black text-slate-800 dark:text-white">Transactions</h1>
            <p className="text-sm text-slate-500">{transactions.length} transactions found</p>
          </div>
        </div>

        <div className="gaming-card p-4 rounded-2xl mb-6 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search by ID, TrxID, Game..." className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-500" />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <Filter className="w-4 h-4 text-gray-400 flex-shrink-0 mr-1" />
            {filters.map((f) => (
              <button key={f.id} onClick={() => setActiveFilter(f.id)} className={`px-4 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition border ${activeFilter === f.id ? 'bg-purple-600 text-white border-purple-600' : 'bg-transparent text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700'}`}>
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? <SkeletonLoader variant="list" count={4} /> : filteredTx.length === 0 ? (
          <EmptyState icon={Package} title="No transactions found" />
        ) : (
          <div className="space-y-3">
            {displayedTx.map((tx) => (
              <div key={tx.id} className="bg-white dark:bg-gray-800 rounded-xl p-3 shadow-sm border border-gray-100 dark:border-gray-700">
                
                {/* Transaction Info */}
                <TransactionItem transaction={tx} />
                
                {/* Action Buttons (শুধুমাত্র নিচে একবার) */}
                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                  <button onClick={() => setSelectedTx(tx)} className="flex-1 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-bold flex items-center justify-center gap-1 hover:bg-gray-200 dark:hover:bg-gray-600 transition">
                    <FileText className="w-3.5 h-3.5" /> Receipt
                  </button>
                  {tx.type === 'purchase' && (
                    <button onClick={() => handleBuyAgain(tx)} disabled={buyingAgain} className="flex-1 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-lg text-xs font-bold flex items-center justify-center gap-1 hover:bg-purple-200 dark:hover:bg-purple-900/50 transition disabled:opacity-50">
                      <RotateCw className={`w-3.5 h-3.5 ${buyingAgain ? 'animate-spin' : ''}`} /> Buy Again
                    </button>
                  )}
                </div>

              </div>
            ))}
            
            {visibleCount < filteredTx.length && (
              <Button variant="secondary" onClick={() => setVisibleCount(prev => prev + 10)} className="w-full mt-4">Load More</Button>
            )}
          </div>
        )}
      </div>

      <TransactionDetailsModal isOpen={!!selectedTx} onClose={() => setSelectedTx(null)} tx={selectedTx} mode="receipt" />
    </div>
  );
};
export default OrderHistory;
