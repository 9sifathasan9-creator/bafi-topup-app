import React, { useEffect, useState } from 'react';
import { Eye, CheckCircle, XCircle, Clock, Copy, Check, History, RefreshCw, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../hooks/useNotifications';
import { supabase, doCopy } from '../../supabaseClient';
import { logAdminAction } from '../../utils/auditLog';
import { formatBDT, formatDate, formatOrderId } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Tabs, { TabPanel } from '../../components/ui/Tabs';

const AdminOrders = () => {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotifications();
  const [orders, setOrders] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [copiedField, setCopiedField] = useState('');
  const [activeTab, setActiveTab] = useState('pending');

  const fetchData = async () => {
    setLoading(true);
    const { data: pending } = await supabase
      .from('orders')
      .select('*, profiles(email, unique_id, full_name)')
      .in('status', ['pending', 'processing'])
      .order('created_at', { ascending: false });
    const { data: hist } = await supabase
      .from('orders')
      .select('*, profiles(email, unique_id, full_name)')
      .in('status', ['completed', 'cancelled', 'failed'])
      .order('created_at', { ascending: false });
    setOrders(pending || []);
    setHistory(hist || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleUpdateStatus = async (orderId, newStatus, userId, amount, gameName, packageName) => {
    try {
      if (newStatus === 'completed') {
        const { error } = await supabase.rpc('approve_order', { order_id: orderId });
        if (error) throw error;

        await supabase.from('notifications').insert({
          user_id: userId,
          title: 'Top-up Completed',
          message: {
            en: `Dear Customer,\\n\\nYour top-up order has been successfully completed.\\n\\nGame: ${gameName}\\nPackage: ${packageName}\\nAmount: ৳${amount}\\n\\nThank you for choosing BAFI Topup!`,
            bn: `প্রিয় গ্রাহক,\\n\\nআপনার টপ-আপ অর্ডারটি সফলভাবে সম্পন্ন হয়েছে।\\n\\nগেম: ${gameName}\\nপ্যাকেজ: ${packageName}\\nপরিমাণ: ৳${amount}\\n\\nবাফি টপআপ বেছে নেওয়ার জন্য ধন্যবাদ!`
          },
          is_read: false
        });

        await logAdminAction('order_completed', 'order', orderId, { userId, amount, gameName, packageName });
        notifySuccess('Order Completed & Notified!');
      } else if (newStatus === 'cancelled') {
        await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);

        await supabase.from('notifications').insert({
          user_id: userId,
          title: 'Order Cancelled',
          message: {
            en: `Dear Customer,\\n\\nWe regret to inform you that your top-up order for ${gameName} (৳${amount}) has been cancelled.\\n\\nIf your balance was deducted, it will be refunded shortly.`,
            bn: `প্রিয় গ্রাহক,\\n\\nদুঃখিত, আপনার ${gameName} (৳${amount}) এর অর্ডারটি বাতিল করা হয়েছে।\\n\\nযদি ব্যালেন্স কাটা হয়ে থাকে, তা শীঘ্রই ফেরত দেওয়া হবে।`
          },
          is_read: false
        });

        await logAdminAction('order_cancelled', 'order', orderId, { userId, amount, gameName, packageName });
        notifySuccess('Order Cancelled & Notified');
      } else {
        await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);
        await logAdminAction(`order_${newStatus}`, 'order', orderId, { userId, amount, gameName, packageName });
        notifySuccess(`Status updated to ${newStatus}`);
      }
      setSelectedOrder(null);
      fetchData();
    } catch (err) { notifyError(err.message); }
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

  const getStatusBadge = (status) => {
    if (status === 'completed') return <Badge variant="success" size="sm">Success</Badge>;
    if (status === 'processing') return <Badge variant="info" size="sm">Processing</Badge>;
    if (status === 'cancelled' || status === 'failed') return <Badge variant="danger" size="sm">Failed</Badge>;
    return <Badge variant="warning" size="sm">Pending</Badge>;
  };

  const getProfile = (order) => {
    if (!order?.profiles) return null;
    return Array.isArray(order.profiles) ? order.profiles[0] : order.profiles;
  };

  const renderTable = (data) => (
    <div className="gaming-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Order ID</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">User</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Game</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Amount</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Status</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {data.map((order) => {
              const profile = getProfile(order);
              return (
                <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition">
                  <td className="px-4 py-3 text-sm font-mono">{formatOrderId(order.id)}</td>
                  <td className="px-4 py-3">
                    <div className="min-w-[140px]">
                      <p className="text-xs font-medium text-gray-800 dark:text-white truncate max-w-[160px]">{profile?.email || 'N/A'}</p>
                      <p className="text-[10px] font-mono font-bold text-purple-600 dark:text-purple-400">{profile?.unique_id || 'N/A'}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm truncate max-w-[120px]">{order.game_name || 'Topup'}</td>
                  <td className="px-4 py-3 text-sm font-bold text-purple-600">{formatBDT(order.amount)}</td>
                  <td className="px-4 py-3">{getStatusBadge(order.status)}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => setSelectedOrder(order)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"><Eye className="w-4 h-4" /></button>
                  </td>
                </tr>
              );
            })}
            {data.length === 0 && <tr><td colSpan="6" className="text-center py-6 text-gray-500">No orders found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );

  const selectedProfile = selectedOrder ? getProfile(selectedOrder) : null;

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition"><ArrowLeft className="w-5 h-5" /></button>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Clock className="w-6 h-6" /> Manage Orders</h1>
        </div>
        <button onClick={fetchData} className="p-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition"><RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} /></button>
      </div>

      <Tabs tabs={[{ id: 'pending', label: 'Pending', icon: Clock, badge: orders.length }, { id: 'history', label: 'History', icon: History }]} activeTab={activeTab} onChange={setActiveTab} variant="pills" fullWidth />

      {loading ? <div className="text-white text-center py-10">Loading...</div> : (
        <>
          <TabPanel id="pending" activeTab={activeTab}>{renderTable(orders)}</TabPanel>
          <TabPanel id="history" activeTab={activeTab}>{renderTable(history)}</TabPanel>
        </>
      )}

      <Modal isOpen={!!selectedOrder} onClose={() => setSelectedOrder(null)} title="Order Details" size="md">
        {selectedOrder && (
          <div className="space-y-4">
            <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-700 space-y-2 text-sm">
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
                  <span className="font-mono font-bold text-gray-800 dark:text-gray-200 text-xs truncate max-w-[120px]">{selectedOrder.user_id}</span>
                  <CopyBtn text={selectedOrder.user_id} field="userId" />
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Order ID</span>
                <div className="flex items-center">
                  <span className="font-mono text-purple-600 text-xs">{formatOrderId(selectedOrder.id)}</span>
                  <CopyBtn text={selectedOrder.id} field="orderId" />
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Game</span>
                <span className="font-bold text-xs">{selectedOrder.game_name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Item</span>
                <span className="font-bold text-xs">{selectedOrder.notes}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Player UID</span>
                <span className="font-mono text-xs">{selectedOrder.player_id}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-gray-700">
                <span className="text-gray-500">Amount</span>
                <span className="font-bold text-green-600">{formatBDT(selectedOrder.amount)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Date</span>
                <span className="text-xs text-gray-600">{formatDate(selectedOrder.created_at)}</span>
              </div>
            </div>

            {selectedOrder.status !== 'completed' && selectedOrder.status !== 'cancelled' && (
              <div className="border-t pt-4">
                <p className="text-sm font-bold mb-3">Update Status:</p>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="primary" size="sm" leftIcon={Clock} onClick={() => handleUpdateStatus(selectedOrder.id, 'processing', selectedOrder.user_id, selectedOrder.amount, selectedOrder.game_name, selectedOrder.notes)}>Processing</Button>
                  <Button variant="success" size="sm" leftIcon={CheckCircle} onClick={() => handleUpdateStatus(selectedOrder.id, 'completed', selectedOrder.user_id, selectedOrder.amount, selectedOrder.game_name, selectedOrder.notes)}>Complete</Button>
                  <Button variant="danger" size="sm" leftIcon={XCircle} onClick={() => handleUpdateStatus(selectedOrder.id, 'cancelled', selectedOrder.user_id, selectedOrder.amount, selectedOrder.game_name, selectedOrder.notes)}>Cancel</Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
export default AdminOrders;
