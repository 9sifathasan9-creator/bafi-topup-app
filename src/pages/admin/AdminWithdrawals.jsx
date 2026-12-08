import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Send, History, RefreshCw, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../hooks/useNotifications';
import { supabase } from '../../supabaseClient';
import { formatBDT, formatDateTime } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Tabs, { TabPanel } from '../../components/ui/Tabs';

const AdminWithdrawals = () => {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotifications();
  const [requests, setRequests] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');

  const fetchData = async () => {
    setLoading(true);
    const { data: pending } = await supabase.from('transactions').select(`*, profiles(email)`).eq('type', 'withdrawal').eq('status', 'pending').order('created_at', { ascending: false });
    const { data: hist } = await supabase.from('transactions').select(`*, profiles(email)`).eq('type', 'withdrawal').neq('status', 'pending').order('created_at', { ascending: false });
    setRequests(pending || []);
    setHistory(hist || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleApprove = async (tx) => {
    try {
      await supabase.from('transactions').update({ status: 'completed' }).eq('id', tx.id);
      const { data: wallet } = await supabase.from('wallets').select('balance').eq('user_id', tx.user_id).single();
      if (wallet) await supabase.from('wallets').update({ balance: Number(wallet.balance) - Math.abs(Number(tx.amount)) }).eq('user_id', tx.user_id);
      await supabase.from('notifications').insert({
        user_id: tx.user_id,
        title: 'Withdrawal Approved',
        message: { 
          en: `Dear Customer,\n\nYour withdrawal request of ৳${Math.abs(tx.amount)} has been successfully processed to your ${tx.method.toUpperCase()} account (${tx.reference}).\n\nThank you for using BAFI Topup.`, 
          bn: `প্রিয় গ্রাহক,\n\nআপনার ৳${Math.abs(tx.amount)} এর উইথড্র রিকোয়েস্টটি আপনার ${tx.method.toUpperCase()} একাউন্টে (${tx.reference}) সফলভাবে প্রসেস করা হয়েছে।\n\nবাফি টপআপ ব্যবহার করার জন্য ধন্যবাদ।` 
        },
        is_read: false
      });
      notifySuccess('Approved & Deducted!'); fetchData();
    } catch (err) { notifyError('Failed'); }
  };

  const handleReject = async (id) => {
    await supabase.from('transactions').update({ status: 'failed' }).eq('id', id);
    await supabase.from('notifications').insert({
        user_id: tx.user_id,
        title: 'Withdrawal Rejected',
        message: { 
          en: `Dear Customer,\n\nWe regret to inform you that your withdrawal request of ৳${Math.abs(tx.amount)} has been rejected.\n\nPlease contact our support team for further assistance.`, 
          bn: `প্রিয় গ্রাহক,\n\nদুঃখিত, আপনার ৳${Math.abs(tx.amount)} এর উইথড্র রিকোয়েস্টটি বাতিল করা হয়েছে।\n\nঅনুগ্রহ করে আরও সহায়তার জন্য আমাদের সাপোর্ট টিমের সাথে যোগাযোগ করুন।` 
        },
        is_read: false
      });
    notifySuccess('Rejected'); fetchData();
  };

  const renderCard = (tx, isPending) => (
    <Card key={tx.id} variant="gaming" padding="md" className="flex flex-col md:flex-row justify-between gap-4 mb-3">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <p className="font-bold text-white">{tx.profiles?.email || 'User'}</p>
          <Badge variant={isPending ? 'warning' : tx.status === 'completed' ? 'success' : 'danger'} size="sm">{tx.status}</Badge>
        </div>
        <p className="text-xs text-gray-400 mb-2">{formatDateTime(tx.created_at)}</p>
        <div className="bg-black/20 p-3 rounded-lg text-sm space-y-1 mb-3">
          <p className="text-gray-300">Method: <strong className="text-white uppercase">{tx.method}</strong></p>
          <p className="text-gray-300">Account: <strong className="text-white font-mono">{tx.reference}</strong></p>
          <p className="text-gray-300">Amount: <strong className="text-red-400 font-bold">{formatBDT(Math.abs(tx.amount))}</strong></p>
        </div>
      </div>
      <div className="flex flex-col items-end justify-between">
        <div className="flex gap-2 mt-3 md:mt-0">
          {isPending && <Button variant="success" size="sm" leftIcon={CheckCircle} onClick={() => handleApprove(tx)}>Approve</Button>}
          {isPending && <Button variant="danger" size="sm" leftIcon={XCircle} onClick={() => handleReject(tx.id, tx)}>Reject</Button>}
        </div>
      </div>
    </Card>
  );

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3"><button onClick={() => navigate(-1)} className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition"><ArrowLeft className="w-5 h-5" /></button><h1 className="text-2xl font-bold text-white flex items-center gap-2"><Send className="w-6 h-6" /> Manage Withdrawals</h1></div>
        <button onClick={fetchData} className="p-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition"><RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} /></button>
      </div>

      <Tabs tabs={[{ id: 'pending', label: 'Pending', icon: RefreshCw, badge: requests.length }, { id: 'history', label: 'History', icon: History }]} activeTab={activeTab} onChange={setActiveTab} variant="pills" fullWidth />

      {loading ? <div className="text-white text-center py-10">Loading...</div> : (
        <>
          <TabPanel id="pending" activeTab={activeTab}>
            {requests.length === 0 ? <Card variant="gaming" padding="lg" className="text-center text-gray-400">No pending withdrawals.</Card> : requests.map(tx => renderCard(tx, true))}
          </TabPanel>
          <TabPanel id="history" activeTab={activeTab}>
            {history.length === 0 ? <Card variant="gaming" padding="lg" className="text-center text-gray-400">No withdrawal history.</Card> : history.map(tx => renderCard(tx, false))}
          </TabPanel>
        </>
      )}
    </div>
  );
};
export default AdminWithdrawals;
