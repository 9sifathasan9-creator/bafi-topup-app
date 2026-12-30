import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Gamepad2, ShoppingCart, CreditCard, Bell, Settings, Send, Wallet, SlidersHorizontal, MessageCircle, HelpCircle, ArrowRightLeft, PanelBottom, ScrollText, Crown } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../supabaseClient';
import { ROUTES } from '../../utils/constants';
import StatsCard from '../../components/admin/StatsCard';
import AnalyticsChart from '../../components/admin/AnalyticsChart';
import RevenueChart from '../../components/admin/RevenueChart';
import Card from '../../components/ui/Card';

const AdminDashboard = () => {
  const { user, isGrandAdmin } = useAuth();
  const [stats, setStats] = useState({ totalUsers: 0, totalGames: 0, totalOrders: 0, totalTransactions: 0 });
  const [pending, setPending] = useState({ orders: 0, deposits: 0, withdrawals: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [usersRes, gamesRes, ordersRes, txRes, depPending, wdPending, ordPending] = await Promise.all([
          supabase.from('profiles').select('*', { count: 'exact', head: true }),
          supabase.from('games').select('*', { count: 'exact', head: true }),
          supabase.from('orders').select('*', { count: 'exact', head: true }),
          supabase.from('transactions').select('*', { count: 'exact', head: true }),
          supabase.from('transactions').select('*', { count: 'exact', head: true }).eq('type', 'deposit').eq('status', 'pending'),
          supabase.from('transactions').select('*', { count: 'exact', head: true }).eq('type', 'withdrawal').eq('status', 'pending'),
          supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'pending')
        ]);
        setStats({ totalUsers: usersRes.count || 0, totalGames: gamesRes.count || 0, totalOrders: ordersRes.count || 0, totalTransactions: txRes.count || 0 });
        setPending({ orders: ordPending.count || 0, deposits: depPending.count || 0, withdrawals: wdPending.count || 0 });
      } catch (err) {} finally { setLoading(false); }
    };
    fetchStats();
  }, []);

  const chartData = [{ name: 'Mon', value: 12 }, { name: 'Tue', value: 19 }, { name: 'Wed', value: 14 }, { name: 'Thu', value: 25 }, { name: 'Fri', value: 22 }, { name: 'Sat', value: 30 }, { name: 'Sun', value: 28 }];

  const renderBadge = (count) => (
    count > 0 ? (
      <span className="absolute top-2 right-2 flex items-center justify-center min-w-[20px] h-5 px-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full z-10 border border-red-600 shadow-sm animate-pulse">{count > 99 ? '99+' : count}</span>
    ) : null
  );

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Admin Dashboard</h1>
          <p className="text-white/70 text-sm">Welcome back, {user?.email?.split('@')[0]}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={Users} label="Total Users" value={loading ? '...' : stats.totalUsers} color="purple" />
        <StatsCard icon={Gamepad2} label="Total Games" value={loading ? '...' : stats.totalGames} color="blue" />
        <StatsCard icon={ShoppingCart} label="Total Orders" value={loading ? '...' : stats.totalOrders} color="green" />
        <StatsCard icon={CreditCard} label="Transactions" value={loading ? '...' : stats.totalTransactions} color="yellow" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <AnalyticsChart data={chartData} title="Weekly Activity" />
        <RevenueChart data={chartData} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mt-6">
        <Link to={ROUTES.ADMIN_ORDERS}><Card variant="gaming" padding="md" hover clickable className="text-center h-full flex flex-col items-center justify-center gap-2 py-5 relative overflow-hidden">{renderBadge(pending.orders)}<ShoppingCart className="w-8 h-8 text-green-500" /><p className="text-[11px] sm:text-xs font-bold text-gray-800 dark:text-white leading-tight">Manage Orders</p></Card></Link>
        <Link to="/admin/deposits"><Card variant="gaming" padding="md" hover clickable className="text-center h-full flex flex-col items-center justify-center gap-2 py-5 relative overflow-hidden">{renderBadge(pending.deposits)}<Wallet className="w-8 h-8 text-teal-500" /><p className="text-[11px] sm:text-xs font-bold text-gray-800 dark:text-white leading-tight">Manage Deposits</p></Card></Link>
        <Link to="/admin/withdrawals"><Card variant="gaming" padding="md" hover clickable className="text-center h-full flex flex-col items-center justify-center gap-2 py-5 relative overflow-hidden">{renderBadge(pending.withdrawals)}<Send className="w-8 h-8 text-orange-500" /><p className="text-[11px] sm:text-xs font-bold text-gray-800 dark:text-white leading-tight">Manage Withdrawals</p></Card></Link>
        <Link to="/admin/payment-settings"><Card variant="gaming" padding="md" hover clickable className="text-center h-full flex flex-col items-center justify-center gap-2 py-5 relative overflow-hidden"><SlidersHorizontal className="w-8 h-8 text-purple-500" /><p className="text-[11px] sm:text-xs font-bold text-gray-800 dark:text-white leading-tight">Payment Settings</p></Card></Link>
        <Link to="/admin/send-notification"><Card variant="gaming" padding="md" hover clickable className="text-center h-full flex flex-col items-center justify-center gap-2 py-5 relative overflow-hidden"><MessageCircle className="w-8 h-8 text-indigo-500" /><p className="text-[11px] sm:text-xs font-bold text-gray-800 dark:text-white leading-tight">Send Notification</p></Card></Link>
        <Link to="/admin/transfers"><Card variant="gaming" padding="md" hover clickable className="text-center h-full flex flex-col items-center justify-center gap-2 py-5 relative overflow-hidden"><ArrowRightLeft className="w-8 h-8 text-emerald-500" /><p className="text-[11px] sm:text-xs font-bold text-gray-800 dark:text-white leading-tight">Transfer History</p></Card></Link>
        <Link to={ROUTES.ADMIN_USERS}><Card variant="gaming" padding="md" hover clickable className="text-center h-full flex flex-col items-center justify-center gap-2 py-5 relative overflow-hidden"><Users className="w-8 h-8 text-blue-500" /><p className="text-[11px] sm:text-xs font-bold text-gray-800 dark:text-white leading-tight">Manage Users</p></Card></Link>
        <Link to={ROUTES.ADMIN_GAMES}><Card variant="gaming" padding="md" hover clickable className="text-center h-full flex flex-col items-center justify-center gap-2 py-5 relative overflow-hidden"><Gamepad2 className="w-8 h-8 text-pink-500" /><p className="text-[11px] sm:text-xs font-bold text-gray-800 dark:text-white leading-tight">Manage Games</p></Card></Link>
        <Link to={ROUTES.ADMIN_NOTICES}><Card variant="gaming" padding="md" hover clickable className="text-center h-full flex flex-col items-center justify-center gap-2 py-5 relative overflow-hidden"><Bell className="w-8 h-8 text-yellow-500" /><p className="text-[11px] sm:text-xs font-bold text-gray-800 dark:text-white leading-tight">Manage Notice Board</p></Card></Link>
        {isGrandAdmin && (
          <Link to="/admin/manage-admins">
            <Card variant="gaming" padding="md" hover clickable className="text-center h-full flex flex-col items-center justify-center gap-2 py-5 relative overflow-hidden border-2 border-yellow-500/50">
              <Crown className="w-8 h-8 text-yellow-400" />
              <p className="text-[11px] sm:text-xs font-bold text-yellow-400 leading-tight">Manage Admins</p>
            </Card>
          </Link>
        )}
        <Link to="/admin/audit-logs">
          <Card variant="gaming" padding="md" hover clickable className="text-center h-full flex flex-col items-center justify-center gap-2 py-5 relative overflow-hidden">
            <ScrollText className="w-8 h-8 text-cyan-500" />
            <p className="text-[11px] sm:text-xs font-bold text-gray-800 dark:text-white leading-tight">Audit Logs</p>
          </Card>
        </Link>
        <Link to="/admin/footer-settings"><Card variant="gaming" padding="md" hover clickable className="text-center h-full flex flex-col items-center justify-center gap-2 py-5 relative overflow-hidden"><PanelBottom className="w-8 h-8 text-indigo-400" /><p className="text-[11px] sm:text-xs font-bold text-gray-800 dark:text-white leading-tight">Footer Settings</p></Card></Link>
        <Link to="/admin/help-settings"><Card variant="gaming" padding="md" hover clickable className="text-center h-full flex flex-col items-center justify-center gap-2 py-5 relative overflow-hidden"><HelpCircle className="w-8 h-8 text-teal-500" /><p className="text-[11px] sm:text-xs font-bold text-gray-800 dark:text-white leading-tight">Help Settings</p></Card></Link>
        <Link to={ROUTES.ADMIN_SETTINGS}><Card variant="gaming" padding="md" hover clickable className="text-center h-full flex flex-col items-center justify-center gap-2 py-5 relative overflow-hidden"><Settings className="w-8 h-8 text-gray-400" /><p className="text-[11px] sm:text-xs font-bold text-gray-800 dark:text-white leading-tight">Site Settings</p></Card></Link>
      </div>
    </div>
  );
};
export default AdminDashboard;
