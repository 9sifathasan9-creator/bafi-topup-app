import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Wallet, RefreshCw, Eye, Copy, Check, History, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../hooks/useNotifications';
import { supabase, doCopy } from '../../supabaseClient';
import { logAdminAction } from '../../utils/auditLog';
import { formatBDT, formatDateTime } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Tabs, { TabPanel } from '../../components/ui/Tabs';

const AdminDeposits = () => {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotifications();
  const [requests, setRequests] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTx, setSelectedTx] = useState(null);
  const [copiedField, setCopiedField] = useState('');
  const [activeTab, setActiveTab] = useState('pending');

  const fetchData = async () => {
    setLoading(true);
    const { data: pending } = await supabase
      .from('transactions')
      .select('*, profiles(email, unique_id, full_name)')
      .eq('type', 'deposit').eq('status', 'pending')
      .order('created_at', { ascending: false });
    const { data: hist } = await supabase
      .from('transactions')
      .select('*, profiles(email, unique_id, full_name)')
      .eq('type', 'deposit').neq('status', 'pending')
      .order('created_at', { ascending: false });
    setRequests(pending || []);
    setHistory(hist || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleApprove = async (txId, userId, amount, tx) => {
    try {
      const { error } = await supabase.rpc('approve_deposit', { tx_id: txId });
      if (error) throw error;

      await supabase.from('notifications').insert({
        user_id: userId,
        title: 'Deposit Approved',
        message: {
          en: `Dear Customer,\\n\\nYour deposit request has been successfully approved.\\n\\nAmount: ৳${amount}\\nMethod: ${tx.method.toUpperCase()}\\nSender: ${tx.sender_number}\\nTrxID: ${tx.reference}\\n\\nThe amount has been added to your wallet. Thank you for using BAFI Topup.`,
          bn: `প্রিয় গ্রাহক,\\n\\nআপনার ডিপোজিট রিকোয়েস্ট সফলভাবে অনুমোদিত হয়েছে।\\n\\nপরিমাণ: ৳${amount}\\nমেথড: ${tx.method.toUpperCase()}\\nসেন্ডার: ${tx.sender_number}\\nTrxID: ${tx.reference}\\n\\nটাকাটি আপনার ওয়ালেটে যোগ করা হয়েছে। বাফি টপআপ ব্যবহার করার জন্য ধন্যবাদ।`
        },
        is_read: false
      });

      await logAdminAction('deposit_approved', 'transaction', txId, {
        userId, amount, method: tx.method, senderNumber: tx.sender_number, trxId: tx.reference
      });

      notifySuccess('Deposit Approved & Notified!');
      setSelectedTx(null);
      fetchData();
    } catch (err) { notifyError(err.message); }
  };

  const handleReject = async (id, userId, amount, tx) => {
    await supabase.from('transactions').update({ status: 'failed' }).eq('id', id);

    await supabase.from('notifications').insert({
      user_id: userId,
      title: 'Deposit Rejected',
      message: {
        en: `Dear Customer,\\n\\nWe regret to inform you that your deposit request of ৳${amount} was rejected.\\n\\nIf you believe this is a mistake, please contact our support team immediately.`,
        bn: `প্রিয় গ্রাহক,\\n\\nদুঃখিত, আপনার ৳${amount} এর ডিপোজিট রিকোয়েস্টটি বাতিল করা হয়েছে।\\n\\nযদি মনে করেন এটি একটি ভুল, তবে অনুগ্রহ করে সাথে সাথে আমাদের সাপোর্ট টিমের সাথে যোগাযোগ করুন।`
      },
      is_read: false
    });

    await logAdminAction('deposit_rejected', 'transaction', id, {
      userId, amount, method: tx.method, senderNumber: tx.sender_number, trxId: tx.reference
    });

    notifySuccess('Deposit Rejected & Notified');
    setSelectedTx(null);
    fetchData();
  };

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
            <p className="font-bold text-white text-sm">{profile?.email || 'N/A'}</p>
            <Badge variant={isPending ? 'warning' : tx.status === 'completed' ? 'success' : 'danger'} size="sm">{tx.status}</Badge>
          </div>
          <p className="text-[10px] font-mono font-bold text-purple-400 mb-1">{profile?.unique_id || 'N/A'}</p>
          <p className="text-xs text-gray-400 mb-2">{formatDateTime(tx.created_at)}</p>
          <div className="bg-black/20 p-3 rounded-lg text-sm space-y-1 mb-3">
            <p className="text-gray-300">Method: <strong className="text-white uppercase">{tx.method}</strong></p>
            <p className="text-gray-300">Sender: <strong className="text-white font-mono">{tx.sender_number || 'N/A'}</strong></p>
            <p className="text-gray-300">TrxID: <strong className="text-white font-mono">{tx.reference || 'N/A'}</strong></p>
          </div>
        </div>
        <div className="flex flex-col items-end justify-between">
          <p className="text-xl font-black text-green-400">{formatBDT(tx.amount)}</p>
          <div className="flex gap-2 mt-3 md:mt-0">
            {isPending && <Button variant="success" size="sm" leftIcon={CheckCircle} onClick={() => handleApprove(tx.id, tx.user_id, tx.amount, tx)}>Approve</Button>}
            {isPending && <Button variant="danger" size="sm" leftIcon={XCircle} onClick={() => handleReject(tx.id, tx.user_id, tx.amount, tx)}>Reject</Button>}
            <Button variant="secondary" size="sm" leftIcon={Eye} onClick={() => setSelectedTx(tx)}>Details</Button>
          </div>
        </div>
      </Card>
    );
  };

  const selectedProfile = selectedTx ? getProfile(selectedTx) : null;

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition"><ArrowLeft className="w-5 h-5" /></button>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Wallet className="w-6 h-6" /> Manage Deposits</h1>
        </div>
        <button onClick={fetchData} className="p-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition"><RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} /></button>
      </div>

      <Tabs tabs={[{ id: 'pending', label: 'Pending', icon: RefreshCw, badge: requests.length }, { id: 'history', label: 'History', icon: History }]} activeTab={activeTab} onChange={setActiveTab} variant="pills" fullWidth />

      {loading ? <div className="text-white text-center py-10">Loading...</div> : (
        <>
          <TabPanel id="pending" activeTab={activeTab}>
            {requests.length === 0 ? <Card variant="gaming" padding="lg" className="text-center text-gray-400">No pending deposits.</Card> : requests.map(tx => renderCard(tx, true))}
          </TabPanel>
          <TabPanel id="history" activeTab={activeTab}>
            {history.length === 0 ? <Card variant="gaming" padding="lg" className="text-center text-gray-400">No deposit history.</Card> : history.map(tx => renderCard(tx, false))}
          </TabPanel>
        </>
      )}

      <Modal isOpen={!!selectedTx} onClose={() => setSelectedTx(null)} title="Deposit Details" size="md">
        {selectedTx && (
          <div className="space-y-3 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl text-sm">
            <div className="flex justify-between items-center">
              <span className="text-gray-500">User Email</span>
              <div className="flex items-center">
                <span className="font-medium text-gray-800 dark:text-white text-xs truncate max-w-[180px]">{selectedProfile?.email || 'N/A'}</span>
                {selectedProfile?.email && <CopyBtn text={selectedProfile.email} field="email" />}
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">BAFI ID</span>
              <div className="flex items-center">
                <span className="font-mono font-bold text-purple-600 dark:text-purple-400 text-xs">{selectedProfile?.unique_id || 'N/A'}</span>
                {selectedProfile?.unique_id && <CopyBtn text={selectedProfile.unique_id} field="bafiId" />}
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">User ID</span>
              <div className="flex items-center">
                <span className="font-mono text-xs text-gray-800 dark:text-gray-200 truncate max-w-[120px]">{selectedTx.user_id}</span>
                <CopyBtn text={selectedTx.user_id} field="userId" />
              </div>
            </div>
            <div className="flex justify-between items-center"><span className="text-gray-500">Method</span><span className="font-bold uppercase text-xs">{selectedTx.method}</span></div>
            <div className="flex justify-between items-center"><span className="text-gray-500">Sender Number</span><div className="flex items-center"><span className="font-mono text-xs">{selectedTx.sender_number || 'N/A'}</span><CopyBtn text={selectedTx.sender_number || ''} field="sender" /></div></div>
            <div className="flex justify-between items-center"><span className="text-gray-500">Transaction ID</span><div className="flex items-center"><span className="font-mono text-purple-600 text-xs">{selectedTx.reference || 'N/A'}</span><CopyBtn text={selectedTx.reference || ''} field="trxId" /></div></div>
            <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-gray-700"><span className="text-gray-500">Amount</span><span className="font-bold text-green-600">{formatBDT(selectedTx.amount)}</span></div>
            <div className="flex justify-between items-center"><span className="text-gray-500">Date</span><span className="text-xs text-gray-600">{formatDateTime(selectedTx.created_at)}</span></div>
          </div>
        )}
      </Modal>
    </div>
  );
};
export default AdminDeposits;
