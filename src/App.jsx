import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/common/Navbar';
import ScrollToTop from './components/common/ScrollToTop';
import Footer from './components/common/Footer';
import BottomNav from './components/common/BottomNav';
import ErrorBoundary from './components/common/ErrorBoundary';
import PWAInstall from './components/toggles/PWAInstall';
import NotificationToast from './components/notifications/NotificationToast';
import ChatWidget from './components/support/ChatWidget';
import PinSetupEnforcer from './components/auth/PinSetupEnforcer';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AdminSidebar from './components/admin/AdminSidebar';
import AdminHeader from './components/admin/AdminHeader';
import { useIdleTimer } from './hooks/useIdleTimer';
import { useAuth } from './hooks/useAuth';

import Home from './pages/public/Home';
import About from './pages/public/About';
import Contact from './pages/public/Contact';
import FAQPage from './pages/public/FAQ';
import Terms from './pages/public/Terms';
import Privacy from './pages/public/Privacy';
import Refund from './pages/public/Refund';
import Blog from './pages/public/Blog';
import BlogPost from './pages/public/BlogPost';
import NotFound from './pages/public/NotFound';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';

import GamesPage from './pages/games/GamesPage';
import GameDetailsPage from './pages/games/GameDetailsPage';
import CategoryPage from './pages/games/CategoryPage';
import PackagePage from './pages/games/PackagePage';
import SearchPage from './pages/games/SearchPage';

import UserDashboard from './pages/user/UserDashboard';
import UserProfile from './pages/user/UserProfile';
import WalletPage from './pages/user/WalletPage';
import TopupHistory from './pages/user/TopupHistory';
import FavoritesPage from './pages/user/FavoritesPage';
import OrderHistory from './pages/user/OrderHistory';
import OrderDetailsPage from './pages/user/OrderDetails';
import Checkout from './pages/user/Checkout';
import ReferralPage from './pages/user/ReferralPage';
import CouponsPage from './pages/user/CouponsPage';
import SupportPage from './pages/user/SupportPage';
import Settings from './pages/user/Settings';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminLogin from './pages/admin/AdminLogin';
import Admin2FA from './pages/admin/Admin2FA';
import AdminGames from './pages/admin/AdminGames';
import AdminNotices from './pages/admin/AdminNotices';
import AdminUsers from './pages/admin/AdminUsers';
import AdminOrders from './pages/admin/AdminOrders';
import AdminTransactions from './pages/admin/AdminTransactions';
import AdminWithdrawals from './pages/admin/AdminWithdrawals';
import AdminDeposits from './pages/admin/AdminDeposits';
import AdminSettings from './pages/admin/AdminSettings';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminCoupons from './pages/admin/AdminCoupons';
import AdminReviews from './pages/admin/AdminReviews';
import AdminTickets from './pages/admin/AdminTickets';
import AdminInventory from './pages/admin/AdminInventory';
import AdminRoles from './pages/admin/AdminRoles';
import AdminBackup from './pages/admin/AdminBackup';
import AdminPaymentSettings from './pages/admin/AdminPaymentSettings';
import AdminAddMoneySettings from './pages/admin/AdminAddMoneySettings';
import AdminWithdrawSettings from './pages/admin/AdminWithdrawSettings';
import AdminSendNotification from './pages/admin/AdminSendNotification';
import AdminHelpSettings from './pages/admin/AdminHelpSettings';
import AdminTransfers from './pages/admin/AdminTransfers';
import AdminFooterSettings from './pages/admin/AdminFooterSettings';
import AdminAuditLogs from './pages/admin/AdminAuditLogs';
import AdminManagement from './pages/admin/AdminManagement';
import AdminSpecialCheck from './pages/admin/AdminSpecialCheck';

const AdminLayoutWrapper = ({ children, title }) => {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const { logout } = useAuth();
  
  // ১৫ মিনিট কাজ না করলে অটো লগআউট
  useIdleTimer(() => { logout(); window.location.href = '/admin/login'; }, 15 * 60 * 1000);
  
  return (
    <div className="flex min-h-screen">
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader onMenuClick={() => setSidebarOpen(true)} title={title} />
        <main className="flex-1 p-4 md:p-6 bg-gradient-to-br from-purple-600 via-blue-500 to-indigo-600">{children}</main>
      </div>
    </div>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <NotificationProvider>
            <AuthProvider>
              <CartProvider>
                <BrowserRouter>
                  <ScrollToTop />
                  <NotificationToast position="top-right" />
                  <PWAInstall />
                  <Routes>
                    <Route path="/admin/login" element={<AdminLogin />} />
                    <Route path="/admin/2fa" element={<Admin2FA />} />
                    <Route path="/admin/special-check" element={<AdminSpecialCheck />} />
                    <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Dashboard"><AdminDashboard /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/analytics" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Analytics"><AdminAnalytics /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/games" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Games"><AdminGames /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/notices" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Notices"><AdminNotices /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/users" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Users"><AdminUsers /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/orders" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Orders"><AdminOrders /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/transactions" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Transactions"><AdminTransactions /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/withdrawals" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Withdrawals"><AdminWithdrawals /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/deposits" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Deposits"><AdminDeposits /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/coupons" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Coupons"><AdminCoupons /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/reviews" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Reviews"><AdminReviews /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/tickets" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Tickets"><AdminTickets /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/inventory" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Inventory"><AdminInventory /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/roles" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Roles"><AdminRoles /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/backup" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Backup"><AdminBackup /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/settings" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Settings"><AdminSettings /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/payment-settings" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Payment Settings"><AdminPaymentSettings /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/payment-settings/add" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Add Money"><AdminAddMoneySettings /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/payment-settings/withdraw" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Withdraw"><AdminWithdrawSettings /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/send-notification" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Send Notification"><AdminSendNotification /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/help-settings" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Help Settings"><AdminHelpSettings /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/transfers" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Transfers"><AdminTransfers /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/footer-settings" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Footer Settings"><AdminFooterSettings /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/audit-logs" element={<ProtectedRoute requireAdmin><AdminLayoutWrapper title="Audit Logs"><AdminAuditLogs /></AdminLayoutWrapper></ProtectedRoute>} />
                    <Route path="/admin/manage-admins" element={<ProtectedRoute requireGrandAdmin><AdminLayoutWrapper title="Manage Admins"><AdminManagement /></AdminLayoutWrapper></ProtectedRoute>} />

                    <Route path="/*" element={
                      <div className="min-h-screen flex flex-col">
                        <Navbar />
                        <div className="flex-1 pb-20 md:pb-0">
                          <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/about" element={<About />} />
                            <Route path="/contact" element={<Contact />} />
                            <Route path="/faq" element={<FAQPage />} />
                            <Route path="/terms" element={<Terms />} />
                            <Route path="/privacy" element={<Privacy />} />
                            <Route path="/refund" element={<Refund />} />
                            <Route path="/blog" element={<Blog />} />
                            <Route path="/blog/:id" element={<BlogPost />} />
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/register" element={<RegisterPage />} />
                            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                            <Route path="/reset-password" element={<ResetPasswordPage />} />
                            <Route path="/verify-email" element={<VerifyEmailPage />} />
                            <Route path="/games" element={<GamesPage />} />
                            <Route path="/games/:id" element={<GameDetailsPage />} />
                            <Route path="/category/:slug" element={<CategoryPage />} />
                            <Route path="/games/:id/categories" element={<CategoryPage />} />
                            <Route path="/games/:id/category/:catId" element={<PackagePage />} />
                            <Route path="/search" element={<SearchPage />} />
                            <Route path="/user" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
                            <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
                            <Route path="/wallet" element={<ProtectedRoute><WalletPage /></ProtectedRoute>} />
                            <Route path="/topup-history" element={<ProtectedRoute><TopupHistory /></ProtectedRoute>} />
                            <Route path="/favorites" element={<ProtectedRoute><FavoritesPage /></ProtectedRoute>} />
                            <Route path="/orders" element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />
                            <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailsPage /></ProtectedRoute>} />
                            <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
                            <Route path="/referral" element={<ProtectedRoute><ReferralPage /></ProtectedRoute>} />
                            <Route path="/coupons" element={<ProtectedRoute><CouponsPage /></ProtectedRoute>} />
                            <Route path="/support" element={<ProtectedRoute><SupportPage /></ProtectedRoute>} />
                            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                            <Route path="*" element={<NotFound />} />
                          </Routes>
                        </div>
                        <Footer />
                        <BottomNav />
                      </div>
                    } />
                  </Routes>
                  <ChatWidget />
                  <PinSetupEnforcer />
                </BrowserRouter>
              </CartProvider>
            </AuthProvider>
          </NotificationProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
export default App;
