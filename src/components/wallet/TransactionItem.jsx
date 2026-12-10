import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { formatBDT, formatDateTime } from '../../utils/formatters';
import Badge from '../ui/Badge';

const TransactionItem = ({ transaction }) => {
  const { t, language } = useLanguage();
  const isPositive = Number(transaction.amount) > 0;
  
  let title = '';
  let subtitle = '';

  // UUID চেক (পুরনো ডাটার জন্য)
  const isUUID = transaction.reference?.length > 20 && transaction.reference.includes('-');

  if (transaction.type === 'deposit') {
    title = language === 'bn' ? 'ক্যাশ ইন' : 'Cash In';
    subtitle = transaction.method?.toUpperCase();
  } else if (transaction.type === 'withdrawal') {
    title = language === 'bn' ? 'উইথড্র' : 'Withdraw';
    subtitle = transaction.method?.toUpperCase();
  } else if (transaction.type === 'purchase') {
    title = transaction.game_name || (language === 'bn' ? 'টপ-আপ' : 'Top-up');
    if (transaction.reference && !isUUID) {
      subtitle = transaction.reference; // প্যাকেজের নাম
    }
  } else if (transaction.type === 'transfer_in') {
    title = language === 'bn' ? 'টাকা গ্রহণ' : 'Transfer Received';
    subtitle = transaction.reference ? `From: ${transaction.reference}` : '';
  } else if (transaction.type === 'transfer_out') {
    title = language === 'bn' ? 'টাকা প্রেরণ' : 'Transfer Sent';
    subtitle = transaction.reference ? `To: ${transaction.reference}` : '';
  } else {
    title = transaction.reference || 'Transaction';
  }

  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700 last:border-0">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-100 dark:border-gray-600 flex items-center justify-center flex-shrink-0">
          <img src="/icon-192.png" alt="Logo" className="w-6 h-6 rounded-md object-cover" />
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
