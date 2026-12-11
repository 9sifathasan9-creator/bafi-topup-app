import React, { useState } from 'react';
import { Receipt, Filter } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import EmptyState from '../common/EmptyState';
import SkeletonLoader from '../common/SkeletonLoader';
import TransactionItem from './TransactionItem';
import Button from '../ui/Button';
import TransactionDetailsModal from './TransactionDetailsModal';

const TransactionList = ({ transactions = [], loading = false }) => {
  const { t } = useLanguage();
  const [filter, setFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(5);
  const [selectedTx, setSelectedTx] = useState(null);

  if (loading) return <SkeletonLoader variant="list" count={4} />;

  const filteredTx = transactions.filter(tx => {
    // 🔥 ভুয়া টপ-আপ ফিল্টার (Wallet Recent Transactions থেকে বাদ যাবে)
    if (tx.type === 'purchase') {
      const gName = tx.game_name ? tx.game_name.trim().toLowerCase() : '';
      if (gName === '' || gName === 'game' || gName === 'null' || gName === 'undefined') {
        return false;
      }
    }

    if (filter === 'all') return true;
    if (filter === 'success') return tx.status === 'completed';
    if (filter === 'failed') return tx.status === 'failed' || tx.status === 'cancelled';
    if (filter === 'deposit') return tx.type === 'deposit';
    if (filter === 'purchase') return tx.type === 'purchase';
    if (filter === 'withdrawal') return tx.type === 'withdrawal';
    if (filter === 'transfer') return tx.type === 'transfer_in' || tx.type === 'transfer_out';
    return true;
  });
  const visibleTx = filteredTx.slice(0, visibleCount);

  const filters = [
    { id: 'all', label: t('all') || 'All' },
    { id: 'success', label: 'Success' },
    { id: 'failed', label: 'Failed' },
    { id: 'deposit', label: 'Deposit' },
    { id: 'purchase', label: 'Purchase' },
    { id: 'withdrawal', label: 'Withdraw' },
    { id: 'transfer', label: 'Transfer' },
  ];

  return (
    <div>
      <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1 scrollbar-hide">
        <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
        {filters.map(f => (
          <button key={f.id} onClick={() => { setFilter(f.id); setVisibleCount(5); }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${filter === f.id ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
            {f.label}
          </button>
        ))}
      </div>
      {filteredTx.length === 0 ? (
        <EmptyState icon={Receipt} title={t('noTransactions') || 'No transactions found'} description="Try changing the filter." />
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {visibleTx.map((tx) => (
            <div key={tx.id} onClick={() => setSelectedTx(tx)} className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition rounded-lg px-1">
              <TransactionItem transaction={tx} />
            </div>
          ))}
        </div>
      )}
      {visibleCount < filteredTx.length && (
        <Button variant="secondary" size="sm" onClick={() => setVisibleCount(prev => prev + 5)} className="w-full mt-4">Load More</Button>
      )}

      <TransactionDetailsModal isOpen={!!selectedTx} onClose={() => { window.history.back(); setSelectedTx(null); }} tx={selectedTx} mode="details" />
    </div>
  );
};
export default TransactionList;
