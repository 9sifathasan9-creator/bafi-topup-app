import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Gamepad2, ShoppingCart, CreditCard, Bell, Settings, Send, Wallet, Clock } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../supabaseClient';
import { ROUTES } from '../../utils/constants';
import StatsCard from '../../components/admin/StatsCard';
import AnalyticsChart from '../../components/admin/AnalyticsChart';
import RevenueChart from '../../components/admin/RevenueChart';
import Card from '../../components/ui/Card';

const AdminDashboard = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalUsers: 0, totalGames: 0, totalOrders: 0, totalTransactions: 0 });
  const [pendingStats, setPendingStats] = useState({ deposits: 0, withdrawals: 0, orders: 0 });
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const [usersRes, gamesRes, ordersRes, txRes, depPending, wdPending, ordPending] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('games').select('*', { count: 'exact', head: true }),
        supabase.from('orders').select('*', { count: 'exact', head: true }),
        supabase.from('transactions').select('*', { count: 'exact', head: true }),
        // পেন্ডিং কাউন্ট বের করা
        supabase.from('transactions').select('*', { count: 'exact', head: true }).eq('type', 'deposit').eq('status', 'pending'),
        supabase.from('transactions').select('*', { count: 'exact', head: true }).eq('type', 'withdrawal').eq('status', 'pending'),
        supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'pending')
      ]);
      
      setStats({
        totalUsers: usersRes.count || 0,
        totalGames: gamesRes.count || 0,
        totalOrders: ordersRes.count || 0,
        totalTransactions: txRes.count || 0,
      });

      setPendingStats({
        deposits: depPending.count || 0,
        withdrawals: wdPending.count || 0,
        orders: ordPending.count || 0
      });

    } catch (err) {
      console.error('Stats fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const chartData = [
    { name: 'Mon', value: 12 }, { name: 'Tue', value: 19 }, { name: 'Wed', value: 14 },
    { name: 'Thu', value: 25 }, { name: 'Fri', value: 22 }, { name: 'Sat', value: 30 }, { name: 'Sun', value: 28 },
  ];

  // এখানে পেন্ডিং এবং হিস্টরি দুটোই রাখা হয়েছে
  const menuItems = [
    { id: 'games', label: t('manageGames') || 'Manage Games', icon: Gamepad2, color: 'text-purple-500', path: ROUTES.ADMIN_GAMES },
    
    // পেন্ডিং বাটনগুলো
    { id: 'pending_orders', label: 'Pending Orders', icon: Clock, color: 'text-orange-500', path: ROUTES.ADMIN_ORDERS, badge: pendingStats.orders },
    { id: 'pending_deposits', label: 'Pending Deposits', icon: Wallet, color: 'text-teal-500', path: '/admin/deposits', badge: pendingStats.deposits },
    { id: 'pending_withdrawals', label: 'Pending Withdrawals', icon: Send, color: 'text-red-500', path: '/admin/withdrawals', badge: pendingStats.withdrawals },
    
    // হিস্টরি বাটনগুলো (আগের মতো)
    { id: 'orders_history', label: 'Orders History', icon: ShoppingCart, color: 'text-green-500', path: ROUTES.ADMIN_ORDERS },
    { id: 'deposit_history', label: 'Deposit History', icon: CreditCard, color: 'text-blue-500', path: ROUTES.ADMIN_TRANSACTIONS },
    { id: 'withdraw_history', label: 'Withdraw History', icon: CreditCard, color: 'text-indigo-500', path: ROUTES.ADMIN_TRANSACTIONS },
    
    // অন্যান্য
    { id: 'users', label: t('manageUsers') || 'Manage Users', icon: Users, color: 'text-blue-500', path: ROUTES.ADMIN_USERS },
    { id: 'notices', label: t('manageNotices') || 'Manage Notices', icon: Bell, color: 'text-pink-500', path: ROUTES.ADMIN_NOTICES },
    { id: 'settings', label: t('settings') || 'Settings', icon: Settings, color: 'text-yellow-500', path: ROUTES.ADMIN_SETTINGS },
  ];

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">{t('adminDashboard') || 'Admin Dashboard'}</h1>
          <p className="text-white/70 text-sm">{t('welcomeBack') || 'Welcome back'}, {user?.email?.split('@')[0]}</p>
        </div>
        <button onClick={fetchStats} className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-lg transition">
          Refresh Data
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={Users} label={t('totalUsers') || 'Total Users'} value={loading ? '...' : stats.totalUsers} color="purple" />
        <StatsCard icon={Gamepad2} label={t('totalGames') || 'Total Games'} value={loading ? '...' : stats.totalGames} color="blue" />
        <StatsCard icon={ShoppingCart} label={t('totalOrders') || 'Total Orders'} value={loading ? '...' : stats.totalOrders} color="green" />
        <StatsCard icon={CreditCard} label={t('totalTransactions') || 'Transactions'} value={loading ? '...' : stats.totalTransactions} color="yellow" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <AnalyticsChart data={chartData} title={t('weeklyActivity') || 'Weekly Activity'} />
        <RevenueChart data={chartData} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mt-6">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.id} to={item.path}>
              <Card variant="gaming" padding="md" hover clickable className="text-center h-full flex flex-col items-center justify-center gap-2 py-5 relative overflow-hidden">
                
                {/* পেন্ডিং কাউন্ট / ডট লজিক */}
                {item.badge !== undefined && (
                  item.badge > 0 ? (
                    <span className="absolute top-2 right-2 flex items-center justify-center min-w-[20px] h-5 px-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full z-10 border border-red-600 shadow-sm animate-pulse">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  ) : (
                    <span className="absolute top-2 right-2 flex h-3 w-3 z-10">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                    </span>
                  )
                )}

                <Icon className={`w-8 h-8 ${item.color}`} />
                <p className="text-[11px] sm:text-xs font-bold text-gray-800 dark:text-white leading-tight">{item.label}</p>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default AdminDashboard;
