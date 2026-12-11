import React, { useEffect } from 'react';
import { CheckCircle, Clock, XCircle, Copy, Check, User, Share2 } from 'lucide-react';
import { formatBDT, formatDateTime } from '../../utils/formatters';
import { doCopy } from '../../supabaseClient';
import Modal from '../ui/Modal';

const TransactionDetailsModal = ({ isOpen, onClose, tx, mode = 'details' }) => {
  const [copied, setCopied] = React.useState('');

  useEffect(() => {
    if (!isOpen) return;
    window.history.pushState({ trxModal: true }, '');
    const handlePopState = () => { onClose(); };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isOpen, onClose]);

  if (!tx || !isOpen) return null;

  const handleCopy = (text, field) => {
    doCopy(text);
    setCopied(field);
    setTimeout(() => setCopied(''), 2000);
  };

  const handleShare = async () => {
    let title = 'Transaction';
    if (tx.type === 'deposit') title = 'Cash In';
    if (tx.type === 'withdrawal') title = 'Withdrawal';
    if (tx.type === 'purchase') title = 'Top-up';
    if (tx.type === 'transfer_in') title = 'Transfer Received';
    if (tx.type === 'transfer_out') title = 'Transfer Sent';

    const text = `🧾 *BAFI TOPUP RECEIPT* 🧾\n\n` +
                 `🆔 Transaction ID: TRX-${tx.id?.slice(0, 8).toUpperCase()}\n` +
                 `📌 Type: ${title}\n` +
                 `💰 Amount: ৳${tx.amount}\n` +
                 `📅 Date: ${formatDateTime(tx.created_at)}\n` +
                 `✅ Status: ${tx.status.toUpperCase()}\n\n` +
                 `Thank you for using BAFI Topup!`;
    if (navigator.share) {
      try { await navigator.share({ title: 'BAFI Topup Receipt', text }); } catch (e) {}
    } else {
      doCopy(text);
      alert('Receipt details copied to clipboard!');
    }
  };

  const CopyBtn = ({ text, field }) => (
    <button onClick={() => handleCopy(text, field)} className="ml-2 p-1 text-gray-400 hover:text-purple-500 transition">
      {copied === field ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );

  const isSuccess = tx.status === 'completed';
  const isPending = tx.status === 'pending';
  
  const StatusIcon = isSuccess ? CheckCircle : isPending ? Clock : XCircle;
  const statusColor = isSuccess ? 'text-green-500' : isPending ? 'text-yellow-500' : 'text-red-500';
  const statusBg = isSuccess ? 'bg-green-50 dark:bg-green-900/20' : isPending ? 'bg-yellow-50 dark:bg-yellow-900/20' : 'bg-red-50 dark:bg-red-900/20';

  let title = 'Transaction';
  if (tx.type === 'deposit') title = 'Cash In';
  if (tx.type === 'withdrawal') title = 'Withdrawal';
  if (tx.type === 'purchase') title = 'Top-up';
  if (tx.type === 'transfer_in') title = 'Transfer Received';
  if (tx.type === 'transfer_out') title = 'Transfer Sent';

  let transferName = '';
  let transferAvatar = '';
  if (tx.type === 'transfer_in' || tx.type === 'transfer_out') {
    try {
      const parsed = JSON.parse(tx.reference);
      transferName = parsed.name || 'Bafi User';
      transferAvatar = parsed.avatar;
    } catch (e) {
      transferName = tx.reference || 'Bafi User';
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={mode === 'receipt' ? 'Transaction Receipt' : 'Transaction Details'} size="sm">
      <div className="space-y-4">
        
        <div className={`p-5 rounded-2xl text-center ${statusBg}`}>
          <StatusIcon className={`w-10 h-10 mx-auto mb-2 ${statusColor}`} />
          <h2 className={`text-2xl font-black ${statusColor} mb-1`}>{formatBDT(tx.amount)}</h2>
          <p className="text-xs font-bold text-gray-700 dark:text-gray-300 capitalize">{tx.status}</p>
        </div>

        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-100 dark:border-gray-700 space-y-3 text-xs">
          
          <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-gray-700">
            <span className="text-gray-500">Type</span>
            <span className="font-bold text-gray-800 dark:text-white">{title}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-gray-500">Transaction ID</span>
            <div className="flex items-center">
              <span className="font-mono text-purple-600 font-bold">TRX-{tx.id?.slice(0, 8).toUpperCase()}</span>
              <CopyBtn text={tx.id} field="id" />
            </div>
          </div>

          {tx.type === 'deposit' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div><span className="text-gray-500 block mb-0.5">Method</span><span className="font-bold text-gray-800 dark:text-white uppercase">{tx.method}</span></div>
                <div><span className="text-gray-500 block mb-0.5">Sender Number</span><div className="flex items-center"><span className="font-mono text-gray-800 dark:text-white">{tx.sender_number || 'N/A'}</span><CopyBtn text={tx.sender_number || ''} field="sender" /></div></div>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                <div><span className="text-gray-500 block mb-0.5">Sender TrxID</span><div className="flex items-center"><span className="font-mono text-gray-800 dark:text-white">{tx.reference || 'N/A'}</span><CopyBtn text={tx.reference || ''} field="ref" /></div></div>
                {tx.agent_trx_id && <div><span className="text-gray-500 block mb-0.5">Agent TrxID</span><div className="flex items-center"><span className="font-mono text-purple-600 font-bold">{tx.agent_trx_id}</span><CopyBtn text={tx.agent_trx_id} field="agent" /></div></div>}
              </div>
            </>
          )}

          {tx.type === 'purchase' && (
            <div className="grid grid-cols-2 gap-2 pb-2 border-b border-gray-200 dark:border-gray-700">
              <div><span className="text-gray-500 block mb-0.5">Game Name</span><span className="font-bold text-gray-800 dark:text-white">{tx.game_name || 'Unknown'}</span></div>
              <div><span className="text-gray-500 block mb-0.5">Package</span><span className="font-bold text-gray-800 dark:text-white">{tx.reference && tx.reference.length < 20 ? tx.reference : 'N/A'}</span></div>
            </div>
          )}

          {(tx.type === 'transfer_in' || tx.type === 'transfer_out') && (
            <div className="flex justify-between items-center">
              <span className="text-gray-500">{tx.type === 'transfer_in' ? 'Received From' : 'Sent To'}</span>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full overflow-hidden bg-gray-200">
                  {transferAvatar ? <img src={transferAvatar} className="w-full h-full object-cover" /> : <User className="w-4 h-4 m-1 text-gray-400" />}
                </div>
                <span className="font-bold text-gray-800 dark:text-white truncate max-w-[120px]">{transferName}</span>
              </div>
            </div>
          )}

          {tx.type === 'withdrawal' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div><span className="text-gray-500 block mb-0.5">Method</span><span className="font-bold text-gray-800 dark:text-white uppercase">{tx.method}</span></div>
                <div><span className="text-gray-500 block mb-0.5">Account</span><div className="flex items-center"><span className="font-mono text-gray-800 dark:text-white">{tx.reference || 'N/A'}</span><CopyBtn text={tx.reference || ''} field="acc" /></div></div>
              </div>
              {tx.agent_trx_id && <div className="pt-2 border-t border-gray-200 dark:border-gray-700"><span className="text-gray-500 block mb-0.5">Agent TrxID</span><div className="flex items-center"><span className="font-mono text-purple-600 font-bold">{tx.agent_trx_id}</span><CopyBtn text={tx.agent_trx_id} field="agent" /></div></div>}
            </>
          )}

          <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-gray-700">
            <span className="text-gray-500">Date & Time</span>
            <span className="text-gray-800 dark:text-white">{formatDateTime(tx.created_at)}</span>
          </div>
        </div>

        {/* বাটনসমূহ */}
        <div className="space-y-2 pt-2">
          <button onClick={onClose} className="w-full py-2.5 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white font-bold rounded-xl hover:bg-gray-300 transition">
            {mode === 'receipt' ? 'Close Receipt' : 'Close Details'}
          </button>
          
          {mode === 'receipt' && (
            <button onClick={handleShare} className="w-full py-2.5 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 transition flex items-center justify-center gap-2">
              <Share2 className="w-5 h-5" /> Share Receipt
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default TransactionDetailsModal;
