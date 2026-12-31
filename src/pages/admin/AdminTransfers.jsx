import React, { useEffect, useState } from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { formatBDT, formatDateTime } from '../../utils/formatters';
import Card from '../../components/ui/Card';

const AdminTransfers = () => {
  const navigate = useNavigate();
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from('transfers').select('*').order('created_at', { ascending: false });
      
      // Batch fetch profiles for sender & receiver
      const userIds = [...new Set([
        ...(data || []).map(t => t.sender_id),
        ...(data || []).map(t => t.receiver_id)
      ].filter(Boolean))];
      
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, email, unique_id, full_name')
        .in('id', userIds.length > 0 ? userIds : ['00000000-0000-0000-0000-000000000000']);
      
      const profileMap = {};
      (profiles || []).forEach(p => { profileMap[p.id] = p; });
      
      const enriched = (data || []).map(t => ({
        ...t,
        sender_unique_id: profileMap[t.sender_id]?.unique_id || 'N/A',
        receiver_unique_id: profileMap[t.receiver_id]?.unique_id || 'N/A',
        sender_name: profileMap[t.sender_id]?.full_name || t.sender_email,
        receiver_name: profileMap[t.receiver_id]?.full_name || t.receiver_email,
      }));
      
      setTransfers(enriched);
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
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Sender</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Receiver</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {transfers.map(t => (
                  <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3 text-xs text-gray-500">{formatDateTime(t.created_at)}</td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-gray-800 dark:text-white truncate max-w-[180px]">{t.sender_email}</p>
                      <p className="text-[10px] font-mono font-bold text-purple-500">{t.sender_unique_id}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-gray-800 dark:text-white truncate max-w-[180px]">{t.receiver_email}</p>
                      <p className="text-[10px] font-mono font-bold text-purple-500">{t.receiver_unique_id}</p>
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-purple-600 text-right">{formatBDT(t.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminTransfers;
