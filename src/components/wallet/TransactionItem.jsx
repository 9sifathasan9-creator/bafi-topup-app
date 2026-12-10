import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { formatBDT, formatDateTime } from '../../utils/formatters';
import Badge from '../ui/Badge';

const TransactionItem = ({ transaction }) => {
  const { t, language } = useLanguage();
  const isPositive = Number(transaction.amount) > 0;
  
  // টাইটেল লজিক
  let title = '';
  if (transaction.type === 'deposit') title = language === 'bn' ? 'ক্যাশ ইন' : 'Cash In';
  else if (transaction.type === 'withdrawal') title = language === 'bn' ? 'উইথড্র' : 'Withdraw';
  else if (transaction.type === 'purchase') {
    const game = transaction.game_name || 'Game';
    const pkg = transaction.reference ? ` (${transaction.reference})` : '';
    title = `Top-up: ${game}${pkg}`;
  }
  else if (transaction.type === 'transfer_in') title = language === 'bn' ? 'টাকা গ্রহণ' : 'Transfer Received';
  else if (transaction.type === 'transfer_out') title = language === 'bn' ? 'টাকা প্রেরণ' : 'Transfer Sent';
  else title = transaction.reference || 'Transaction';

  // ইউনিক ট্রানজেকশন আইডি (যেমন: TRX-A1B2C3D4)
  const trxId = transaction.id ? `TRX-${transaction.id.slice(0, 8).toUpperCase()}` : 'N/A';

  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700 last:border-0">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-100 dark:border-gray-600 flex items-center justify-center flex-shrink-0">
          <img src="/icon-192.png" alt="Logo" className="w-6 h-6 rounded-md object-cover" />
        </div>
        <div>
          <p className="text-sm font-bold text-gray-800 dark:text-white line-clamp-1">{title}</p>
          <p className="text-[10px] text-purple-600 dark:text-purple-400 font-mono mt-0.5">{trxId}</p>
          <p className="text-[10px] text-gray-500 dark:text-gray-400">{formatDateTime(transaction.created_at)}</p>
        </div>
      </div>
      <div className="text-right">
        <p className={`text-sm font-bold ${isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
          {isPositive ? '+' : ''}{formatBDT(transaction.amount)}
        </p>
        <Badge variant={transaction.status === 'completed' ? 'success' : transaction.status === 'pending' ? 'warning' : 'danger'} size="sm" className="mt-1">
          {t(transaction.status) || transaction.status}
        </Badge>
      </div>
    </div>
  );
};
export default TransactionItem;
