import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, FileText, DollarSign, ShoppingCart, User, Settings, RefreshCw } from 'lucide-react';
import { supabase, ADMIN_EMAIL } from '../../supabaseClient';
import { useAuth } from '../../hooks/useAuth';
import { formatDateTime } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';

const actionConfig = {
  deposit_approved: { label: 'Deposit Approved', color: 'green' },
  deposit_rejected: { label: 'Deposit Rejected', color: 'red' },
  withdrawal_approved: { label: 'Withdrawal Approved', color: 'green' },
  withdrawal_rejected: { label: 'Withdrawal Rejected', color: 'red' },
  order_completed: { label: 'Order Completed', color: 'blue' },
  order_cancelled: { label: 'Order Cancelled', color: 'red' },
  order_processing: { label: 'Order Processing', color: 'yellow' },
  user_balance_updated: { label: 'Balance Updated', color: 'purple' },
  user_role_changed: { label: 'Role Changed', color: 'purple' },
  game_added: { label: 'Game Added', color: 'blue' },
  game_updated: { label: 'Game Updated', color: 'blue' },
  game_deleted: { label: 'Game Deleted', color: 'red' },
  notice_added: { label: 'Notice Added', color: 'blue' },
  notice_deleted: { label: 'Notice Deleted', color: 'red' },
};

const colorMap = {
  green: { bg: 'bg-green-500/20', text: 'text-green-400' },
  red: { bg: 'bg-red-500/20', text: 'text-red-400' },
  blue: { bg: 'bg-blue-500/20', text: 'text-blue-400' },
  yellow: { bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
  purple: { bg: 'bg-purple-500/20', text: 'text-purple-400' },
  gray: { bg: 'bg-gray-500/20', text: 'text-gray-400' },
};

const AdminAuditLogs = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const isGrandAdmin = user?.email === ADMIN_EMAIL;

  const fetchLogs = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);
    
    if (error) console.error('Fetch audit logs error:', error);
    setLogs(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchLogs(); }, []);

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'deposit', label: 'Deposits' },
    { id: 'withdrawal', label: 'Withdrawals' },
    { id: 'order', label: 'Orders' },
    { id: 'user', label: 'Users' },
    { id: 'game', label: 'Games' },
  ];

  const filtered = filter === 'all' 
    ? logs 
    : logs.filter(l => l.action.startsWith(filter));

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Shield className="w-6 h-6" /> Audit Logs
          </h1>
          <p className="text-white/70 text-xs mt-0.5">
            {isGrandAdmin ? 'You are viewing ALL logs (Grand Admin access)' : 'You are viewing admin logs only'}
          </p>
        </div>
        <Badge variant={isGrandAdmin ? 'warning' : 'info'} size="md">
          {isGrandAdmin ? '👑 Grand Admin' : '🛡️ Admin'}
        </Badge>
        <button onClick={fetchLogs} className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition">
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {filters.map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${filter === f.id ? 'bg-purple-600 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Card variant="gaming" padding="lg" className="text-center text-white">Loading...</Card>
      ) : filtered.length === 0 ? (
        <Card variant="gaming" padding="lg" className="text-center text-gray-400">No logs found.</Card>
      ) : (
        <div className="space-y-2">
          {filtered.map(log => {
            const config = actionConfig[log.action] || { label: log.action, color: 'gray' };
            const colors = colorMap[config.color] || colorMap.gray;
            return (
              <Card key={log.id} variant="gaming" padding="md">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg ${colors.bg} flex items-center justify-center flex-shrink-0`}>
                    <FileText className={`w-5 h-5 ${colors.text}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="text-sm font-bold text-white">{config.label}</h3>
                      <Badge variant={log.actor_role === 'grand_admin' ? 'warning' : 'info'} size="sm">
                        {log.actor_role === 'grand_admin' ? '👑 Grand Admin' : '🛡️ Admin'}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-400">
                      By <strong className="text-white">{log.actor_name}</strong> ({log.actor_email})
                    </p>
                    {log.details && Object.keys(log.details).length > 0 && (
                      <div className="mt-2 p-2 bg-black/40 rounded-lg text-xs text-gray-300 flex flex-wrap gap-x-4 gap-y-1">
                        {Object.entries(log.details).map(([k, v]) => (
                          v !== null && v !== undefined && v !== '' && (
                            <span key={k}>
                              <span className="text-gray-500">{k}:</span>{' '}
                              <strong className="text-white">{String(v)}</strong>
                            </span>
                          )
                        ))}
                      </div>
                    )}
                    <p className="text-[10px] text-gray-500 mt-2">{formatDateTime(log.created_at)}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminAuditLogs;
