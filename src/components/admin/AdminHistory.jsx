import React, { useEffect, useState } from 'react';
import { X, RefreshCw, Copy, Check } from 'lucide-react';
import { supabase, doCopy } from '../../supabaseClient';
import { formatBDT, formatDateTime } from '../../utils/formatters';
import Modal from '../ui/Modal';
import Badge from '../ui/Badge';

const AdminHistory = ({ isOpen, onClose, type, title }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedField, setCopiedField] = useState('');

  const fetchHistory = async () => {
    setLoading(true);
    let query = supabase.from('transactions').select('*');
    
    if (type === 'deposit') query = query.eq('type', 'deposit');
    if (type === 'withdrawal') query = query.eq('type', 'withdrawal');
    
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) console.error(error);
    setHistory(data || []);
    setLoading(false);
  };

  useEffect(() => {
    if (isOpen && type !== 'order') fetchHistory();
  }, [isOpen, type]);

  const handleCopy = (text, field) => {
    doCopy(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(''), 2000);
  };

  const CopyBtn = ({ text, field }) => (
    <button onClick={() => handleCopy(text, field)} className="ml-2 p-1 text-gray-400 hover:text-purple-500 transition">
      {copiedField === field ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title || 'History'} size="lg">
      <div className="flex justify-end mb-2">
        <button onClick={fetchHistory} className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-lg text-xs font-bold hover:bg-gray-200 transition">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>
      
      {loading ? <p className="text-center text-gray-500 py-6">Loading...</p> : history.length === 0 ? (
        <p className="text-center text-gray-500 py-6">No history found.</p>
      ) : (
        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2">
          {history.map((tx) => (
            <div key={tx.id} className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-100 dark:border-gray-700 text-sm">
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold uppercase text-xs text-purple-600">{tx.type}</span>
                <Badge variant={tx.status === 'completed' ? 'success' : tx.status === 'pending' ? 'warning' : 'danger'} size="sm">{tx.status}</Badge>
              </div>
              <div className="flex justify-between items-center text-xs text-gray-600 dark:text-gray-400 mb-1">
                <span>TrxID: <span className="font-mono">{tx.id.slice(0, 12)}...</span></span>
                <CopyBtn text={tx.id} field={`tx-${tx.id}`} />
              </div>
              {tx.sender_number && <p className="text-xs text-gray-600">Sender: {tx.sender_number}</p>}
              {tx.reference && <p className="text-xs text-gray-600">Ref: {tx.reference}</p>}
              <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                <span className="text-xs text-gray-500">{formatDateTime(tx.created_at)}</span>
                <span className={`font-bold ${Number(tx.amount) > 0 ? 'text-green-600' : 'text-red-600'}`}>{formatBDT(tx.amount)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
};
export default AdminHistory;
