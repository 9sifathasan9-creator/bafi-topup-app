import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Send, History, RefreshCw, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../hooks/useNotifications';
import { supabase } from '../../supabaseClient';
import { logAdminAction } from '../../utils/auditLog';
import { formatBDT, formatDateTime } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Tabs, { TabPanel } from '../../components/ui/Tabs';

const AdminWithdrawals = () => {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotifications();
  const [requests, setRequests] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [approvingTx, setApprovingTx] = useState(null);
  const [agentTrxId, setAgentTrxId] = useState('');
  const [processing, setProcessing] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    const { data: pending } = await supabase
      .from('transactions')
      .select('*, profiles(email, unique_id, full_name)')
      .eq('type', 'withdrawal').eq('status', 'pending')
      .order('created_at', { ascending: false });
    const { data: hist } = await supabase
      .from('transactions')
      .select('*, profiles(email, unique_id, full_name)')
      .eq('type', 'withdrawal').neq('status', 'pending')
      .order('created_at', { ascending: false });
    setRequests(pending || []);
    setHistory(hist || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleApproveClick = (tx) => {
    setApprovingTx(tx);
    setAgentTrxId('');
  };

  const confirmApprove = async () => {
    if (!agentTrxId.trim()) return notifyError('Agent TrxID is required');
    setProcessing(true);
    try {
      await supabase.from('transactions').update({ status: 'completed', agent_trx_id: agentTrxId.trim() }).eq('id', approvingTx.id);

      const { data: wallet } = await supabase.from('wallets').select('balance').eq('user_id', approvingTx.user_id).single();
      if (wallet) {
        await supabase.from('wallets').update({ balance: Number(wallet.balance) - Math.abs(Number(approvingTx.amount)) }).eq('user_id', approvingTx.user_id);
      }

      await supabase.from('notifications').insert({
        user_id: approvingTx.user_id,
        title: 'Withdrawal Approved',
        message: {
          en: `Dear Customer,\\n\\nYour withdrawal request of ৳${Math.abs(approvingTx.amount)} has been successfully processed to your ${approvingTx.method.toUpperCase()} account.\\n\\nAgent TrxID: ${agentTrxId.trim()}\\n\\nThank you for using BAFI Topup.`,
          bn: `প্রিয় গ্রাহক,\\n\\nআপনার ৳${Math.abs(approvingTx.amount)} এর উইথড্র রিকোয়েস্টটি আপনার ${approvingTx.method.toUpperCase()} একাউন্টে সফলভাবে প্রসেস করা হয়েছে।\\n\\nএজেন্ট TrxID: ${agentTrxId.trim()}\\n\\nবাফি টপআপ ব্যবহার করার জন্য ধন্যবাদ।`
        },
        is_read: false
      });

      await logAdminAction('withdrawal_approved', 'transaction', approvingTx.id, {
        userId: approvingTx.user_id, amount: Math.abs(approvingTx.amount),
        method: approvingTx.method, accountNumber: approvingTx.reference, agentTrxId: agentTrxId.trim()
      });

      notifySuccess('Approved & Agent TrxID Saved!');
      setApprovingTx(null);
      fetchData();
    } catch (err) {
      notifyError('Failed to approve');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (tx) => {
    if (!window.confirm('Reject this withdrawal request?')) return;
    await supabase.from('transactions').update({ status: 'failed' }).eq('id', tx.id);

    await supabase.from('notifications').insert({
      user_id: tx.user_id,
      title: 'Withdrawal Rejected',
      message: {
        en: `Dear Customer,\\n\\nWe regret to inform you that your withdrawal request of ৳${Math.abs(tx.amount)} has been rejected.\\n\\nPlease contact our support team for further assistance.`,
        bn: `প্রিয় গ্রাহক,\\n\\nদুঃখিত, আপনার ৳${Math.abs(tx.amount)} এর উইথড্র রিকোয়েস্টটি বাতিল করা হয়েছে।\\n\\nঅনুগ্রহ করে আরও সহায়তার জন্য আমাদের সাপোর্ট টিমের সাথে যোগাযোগ করুন।`
      },
      is_read: false
    });

    await logAdminAction('withdrawal_rejected', 'transaction', tx.id, {
      userId: tx.user_id, amount: Math.abs(tx.amount), method: tx.method, accountNumber: tx.reference
    });

    notifySuccess('Rejected');
    fetchData();
  };

  const getProfile = (tx) => {
    if (!tx?.profiles) return null;
    return Array.isArray(tx.profiles) ? tx.profiles[0] : tx.profiles;
  };

  const renderCard = (tx, isPending) => {
    const profile = getProfile(tx);
    return (
      <Card key={tx.id} variant="gaming" padding="md" className="flex flex-col md:flex-row justify-between gap-4 mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-bold text-white text-sm">{profile?.email || 'User'}</p>
            <Badge variant={isPending ? 'warning' : tx.status === 'completed' ? 'success' : 'danger'} size="sm">{tx.status}</Badge>
          </div>
          <p className="text-[10px] font-mono font-bold text-purple-400 mb-1">{profile?.unique_id || 'N/A'}</p>
          <p className="text-xs text-gray-400 mb-2">{formatDateTime(tx.created_at)}</p>
          <div className="bg-black/20 p-3 rounded-lg text-sm space-y-1 mb-3">
            <p className="text-gray-300">Method: <strong className="text-white uppercase">{tx.method}</strong></p>
            <p className="text-gray-300">Account: <strong className="text-white font-mono">{tx.reference}</strong></p>
            <p className="text-gray-300">Amount: <strong className="text-red-400 font-bold">{formatBDT(Math.abs(tx.amount))}</strong></p>
            {tx.agent_trx_id && <p className="text-gray-300">Agent TrxID: <strong className="text-purple-400 font-mono">{tx.agent_trx_id}</strong></p>}
          </div>
        </div>
        <div className="flex flex-col items-end justify-between">
          <div className="flex gap-2 mt-3 md:mt-0">
            {isPending && <Button variant="success" size="sm" leftIcon={CheckCircle} onClick={() => handleApproveClick(tx)}>Approve</Button>}
            {isPending && <Button variant="danger" size="sm" leftIcon={XCircle} onClick={() => handleReject(tx)}>Reject</Button>}
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition"><ArrowLeft className="w-5 h-5" /></button>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Send className="w-6 h-6" /> Manage Withdrawals</h1>
        </div>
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

      <Modal isOpen={!!approvingTx} onClose={() => setApprovingTx(null)} title="Approve Withdrawal" size="sm">
        {approvingTx && (
          <div className="space-y-4">
            <div className="p-3 bg-gray-800 rounded-lg text-sm space-y-1 text-gray-300">
              <p>Email: <strong className="text-white">{getProfile(approvingTx)?.email || 'N/A'}</strong></p>
              <p>BAFI ID: <strong className="text-purple-400 font-mono">{getProfile(approvingTx)?.unique_id || 'N/A'}</strong></p>
              <p>Amount: <strong className="text-green-400">{formatBDT(Math.abs(approvingTx.amount))}</strong></p>
              <p>Method: <strong className="text-white uppercase">{approvingTx.method}</strong></p>
              <p>Account: <strong className="text-white font-mono">{approvingTx.reference}</strong></p>
            </div>
            <Input label="Agent Transaction ID (Required)" value={agentTrxId} onChange={(e) => setAgentTrxId(e.target.value)} placeholder="e.g. 8N7A2B3C4D" required />
            <p className="text-[10px] text-gray-500">Enter the TrxID you received from the payment gateway (bKash/Nagad) after sending the money.</p>
            <div className="flex gap-3 pt-2">
              <Button variant="secondary" onClick={() => setApprovingTx(null)} fullWidth>Cancel</Button>
              <Button variant="success" onClick={confirmApprove} loading={processing} fullWidth>Confirm Approval</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
export default AdminWithdrawals;
