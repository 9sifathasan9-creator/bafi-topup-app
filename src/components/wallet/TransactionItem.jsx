import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { formatBDT, formatDateTime } from '../../utils/formatters';
import Badge from '../ui/Badge';

const TransactionItem = ({ transaction }) => {
  const { t, language } = useLanguage();
  const isPositive = Number(transaction.amount) > 0;
  
  let title = '';
  let subtitle = '';
  let avatarUrl = '/icon-192.png';

  if (transaction.type === 'deposit') {
    title = language === 'bn' ? 'ক্যাশ ইন' : 'Cash In';
    subtitle = transaction.method?.toUpperCase();
  } else if (transaction.type === 'withdrawal') {
    title = language === 'bn' ? 'উইথড্র' : 'Withdraw';
    subtitle = transaction.method?.toUpperCase();
  } else if (transaction.type === 'purchase') {
    if (!transaction.game_name || transaction.game_name === 'Game') return null;
    title = language === 'bn' ? 'টপ-আপ' : 'Top-up';
    subtitle = transaction.game_name;
  } else if (transaction.type === 'transfer_in') {
    title = language === 'bn' ? 'টাকা গ্রহণ' : 'Transfer Received';
    try {
      const parsed = JSON.parse(transaction.reference);
      subtitle = `From: ${parsed.name || 'Bafi User'}`;
      if (parsed.avatar) avatarUrl = parsed.avatar;
    } catch {
      subtitle = `From: ${transaction.reference}`;
    }
  } else if (transaction.type === 'transfer_out') {
    title = language === 'bn' ? 'টাকা প্রেরণ' : 'Transfer Sent';
    try {
      const parsed = JSON.parse(transaction.reference);
      subtitle = `To: ${parsed.name || 'Bafi User'}`;
      if (parsed.avatar) avatarUrl = parsed.avatar;
    } catch {
      subtitle = `To: ${transaction.reference}`;
    }
  } else {
    title = transaction.reference || 'Transaction';
  }

  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700 last:border-0">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gray-50 dark:bg-gray-700 border border-gray-100 dark:border-gray-600 flex items-center justify-center flex-shrink-0 overflow-hidden">
          <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
        </div>
        <div>
          <p className="text-sm font-bold text-gray-800 dark:text-white line-clamp-1">{title}</p>
          {subtitle && <p className="text-[11px] text-purple-600 dark:text-purple-400 font-medium truncate max-w-[150px]">{subtitle}</p>}
          <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">{formatDateTime(transaction.created_at)}</p>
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
