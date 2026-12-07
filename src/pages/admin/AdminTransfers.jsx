import React, { useEffect, useState } from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { formatBDT, formatDateTime } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';

const AdminTransfers = () => {
  const navigate = useNavigate();
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from('transfers').select('*').order('created_at', { ascending: false });
      setTransfers(data || []);
      setLoading(false);
    };
    fetch();
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition"><ArrowLeft className="w-5 h-5" /></button>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Send className="w-6 h-6" /> Transfer History</h1>
      </div>

      {loading ? <div className="text-white text-center py-10">Loading...</div> : transfers.length === 0 ? (
        <Card variant="gaming" padding="lg" className="text-center text-gray-400">No transfers found.</Card>
      ) : (
        <div className="gaming-card overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Sender</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Receiver</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {transfers.map(t => (
                <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-4 py-3 text-xs text-gray-500">{formatDateTime(t.created_at)}</td>
                  <td className="px-4 py-3 text-sm text-gray-800 dark:text-white">{t.sender_email}</td>
                  <td className="px-4 py-3 text-sm text-gray-800 dark:text-white">{t.receiver_email}</td>
                  <td className="px-4 py-3 text-sm font-bold text-purple-600 text-right">{formatBDT(t.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
export default AdminTransfers;
