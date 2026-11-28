import React, { useEffect, useState } from 'react';
import { RefreshCw, Copy, Check } from 'lucide-react';
import { supabase, doCopy } from '../../supabaseClient';
import { formatBDT, formatDateTime, formatOrderId } from '../../utils/formatters';
import Modal from '../ui/Modal';
import Badge from '../ui/Badge';

const AdminOrderHistory = ({ isOpen, onClose }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedField, setCopiedField] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    setOrders(data || []);
    setLoading(false);
  };

  useEffect(() => { if (isOpen) fetchOrders(); }, [isOpen]);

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
    <Modal isOpen={isOpen} onClose={onClose} title="Order History" size="lg">
      <div className="flex justify-end mb-2">
        <button onClick={fetchOrders} className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-lg text-xs font-bold hover:bg-gray-200 transition">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {loading ? <p className="text-center text-gray-500 py-6">Loading...</p> : orders.length === 0 ? (
        <p className="text-center text-gray-500 py-6">No orders found.</p>
      ) : (
        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2">
          {orders.map((order) => (
            <div key={order.id} className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-100 dark:border-gray-700 text-sm">
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold text-xs text-gray-800 dark:text-white">{order.game_name} - {order.notes}</span>
                <Badge variant={order.status === 'completed' ? 'success' : order.status === 'pending' ? 'warning' : 'danger'} size="sm">{order.status}</Badge>
              </div>
              <div className="flex justify-between items-center text-xs text-gray-600 dark:text-gray-400">
                <span>Order ID: {formatOrderId(order.id)}</span>
                <CopyBtn text={order.id} field={`order-${order.id}`} />
              </div>
              <div className="flex justify-between items-center text-xs text-gray-600 dark:text-gray-400 mt-1">
                <span>Player UID: {order.player_id}</span>
                <CopyBtn text={order.player_id} field={`player-${order.id}`} />
              </div>
              <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                <span className="text-xs text-gray-500">{formatDateTime(order.created_at)}</span>
                <span className="font-bold text-purple-600">{formatBDT(order.amount)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
};
export default AdminOrderHistory;
