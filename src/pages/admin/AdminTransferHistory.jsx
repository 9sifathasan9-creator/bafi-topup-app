import React, { useEffect, useState } from 'react';
import { ArrowLeft, Send, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { formatBDT, formatDateTime } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';

const AdminTransferHistory = () => {
  const navigate = useNavigate();
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTransfers = async () => {
      const { data } = await supabase
        .from('transactions')
        .select('*')
        .in('type', ['transfer_out', 'transfer_in'])
        .order('created_at', { ascending: false });
      setTransfers(data || []);
      setLoading(false);
    };
    fetchTransfers();
  }, []);

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <button onClick={() => navigate(-1)} className="text-white/80 hover:text-white flex items-center gap-2 font-medium">
        <ArrowLeft className="w-4 h-4"/> Back
      </button>
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Send className="w-6 h-6" /> Transfer History</h1>
        <p className="text-white/70 text-sm">All user-to-user money transfers.</p>
      </div>

      {loading ? <div className="text-white text-center py-10">Loading...</div> : (
        <Card variant="gaming" padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Reference</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {transfers.map(tx => (
                  <tr key={tx.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition">
                    <td className="px-4 py-3 text-xs text-gray-500">{formatDateTime(tx.created_at)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={tx.type === 'transfer_in' ? 'success' : 'danger'} size="sm">
                        {tx.type === 'transfer_in' ? 'Received' : 'Sent'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-800 dark:text-white">{tx.reference}</td>
                    <td className={`px-4 py-3 text-right font-bold ${tx.amount > 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {tx.amount > 0 ? '+' : ''}{formatBDT(tx.amount)}
                    </td>
                  </tr>
                ))}
                {transfers.length === 0 && <tr><td colSpan="4" className="text-center py-6 text-gray-500">No transfers yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};
export default AdminTransferHistory;
