import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, User, Shield, LogOut, Wallet, Home, Gamepad2, Receipt, LogIn } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../context/LanguageContext';
import { useWallet } from '../../hooks/useWallet';
import { ROUTES } from '../../utils/constants';
import LanguageToggle from '../toggles/LanguageToggle';
import ThemeToggle from '../toggles/ThemeToggle';
import NotificationBell from '../notifications/NotificationBell';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const { t } = useLanguage();
  const { formattedBalance } = useWallet();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.HOME);
    setMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { path: ROUTES.HOME, icon: Home, label: t('home') || 'Home' },
    { path: ROUTES.GAMES, icon: Gamepad2, label: t('topup') || 'Top Up' },
    { path: ROUTES.WALLET, icon: Wallet, label: t('wallet') || 'Wallet' },
    { path: ROUTES.ORDERS, icon: Receipt, label: t('transactions') || 'Transactions' },
    { path: ROUTES.USER_PROFILE, icon: User, label: t('account') || 'Account' },
  ];

  return (
    <nav className="bg-white/90 dark:bg-white/10 backdrop-blur-lg border-b border-gray-200 dark:border-white/20 sticky top-0 z-50 shadow-sm dark:shadow-none">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          
          <Link to={ROUTES.HOME} className="flex items-center space-x-2 flex-shrink-0">
            <img src="/icon-192.png" alt="BAFI Topup" className="w-8 h-8 rounded-lg shadow-sm object-cover" />
            <span className="text-slate-800 dark:text-white font-bold text-base sm:text-lg hidden sm:block">BAFI Topup</span>
          </Link>

          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link key={link.path} to={link.path} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition ${active ? 'bg-gray-100 dark:bg-white/20 text-purple-600 dark:text-white font-bold' : 'text-slate-600 dark:text-white/80 hover:text-slate-900 hover:bg-gray-50 dark:hover:text-white dark:hover:bg-white/10'}`}>
                  <Icon className="w-4 h-4" /><span className="text-sm">{link.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="flex items-center space-x-1.5 sm:space-x-2">
            {isAuthenticated && (
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-gray-100 dark:bg-white/10 rounded-lg">
                <Wallet className="w-3.5 h-3.5 text-slate-600 dark:text-white" />
                <span className="text-slate-800 dark:text-white font-semibold text-xs">{formattedBalance}</span>
              </div>
            )}
            
            {isAuthenticated && isAdmin && (
              <Link to={ROUTES.ADMIN_DASHBOARD} className="p-2 bg-orange-500/10 text-orange-500 rounded-lg hover:bg-orange-500/20 transition" title="Admin Panel">
                <Shield className="w-5 h-5" />
              </Link>
            )}
            {isAuthenticated && isAdmin && (
              <Link to={ROUTES.ADMIN_DASHBOARD} className="md:hidden p-1.5 text-orange-500 bg-orange-500/10 rounded-lg" title="Admin Panel">
                <Shield className="w-4 h-4" />
              </Link>
            )}
            {isAuthenticated && <NotificationBell />}
            <LanguageToggle />
            <ThemeToggle />

            {/* Desktop Auth Buttons */}
            <div className="hidden md:flex items-center space-x-2 ml-1 border-l border-gray-200 dark:border-gray-700 pl-2">
              {isAuthenticated ? (
                <>
                  <Link to={ROUTES.USER_DASHBOARD} className="p-1.5 text-slate-600 dark:text-white/80 hover:text-purple-600 dark:hover:text-white rounded-lg transition" title="User Dashboard">
                    <User className="w-5 h-5" />
                  </Link>
                  {isAdmin && (
                    <Link to={ROUTES.ADMIN_DASHBOARD} className="p-1.5 text-orange-500 hover:text-orange-400 rounded-lg transition" title="Admin Dashboard">
                      <Shield className="w-5 h-5" />
                    </Link>
                  )}
                  <button onClick={handleLogout} className="p-1.5 text-slate-600 dark:text-white/80 hover:text-red-500 rounded-lg transition" title="Logout">
                    <LogOut className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <Link to={ROUTES.LOGIN} className="flex items-center gap-1.5 px-4 py-1.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition text-sm font-bold">
                  <LogIn className="w-4 h-4" /> {t('login') || 'Login'}
                </Link>
              )}
            </div>

            {/* Mobile Login Button (Always visible if not logged in) */}
            {!isAuthenticated && (
              <Link to={ROUTES.LOGIN} className="md:hidden flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs font-bold rounded-lg shadow-sm">
                <LogIn className="w-3.5 h-3.5" /> {t('login') || 'Login'}
              </Link>
            )}

            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-1.5 text-slate-800 dark:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition">
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-gray-900/95 backdrop-blur-lg border-t border-gray-200 dark:border-white/20 absolute w-full shadow-2xl">
          <div className="px-4 py-3 space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link key={link.path} to={link.path} onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2 text-slate-700 dark:text-white/90 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition">
                  <Icon className="w-4 h-4" /> {link.label}
                </Link>
              );
            })}
            
            <div className="h-px bg-gray-200 dark:bg-white/10 my-2"></div>

            {isAuthenticated ? (
              <>
                <Link to={ROUTES.USER_DASHBOARD} onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2 text-slate-700 dark:text-white/90 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition font-bold">
                  <User className="w-4 h-4" /> User Dashboard
                </Link>
                {isAdmin && (
                  <Link to={ROUTES.ADMIN_DASHBOARD} onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2 text-orange-500 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition font-bold">
                    <Shield className="w-4 h-4" /> Admin Panel
                  </Link>
                )}
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 text-red-500 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition">
                  <LogOut className="w-4 h-4" /> {t('logout') || 'Logout'}
                </button>
              </>
            ) : (
              <Link to={ROUTES.LOGIN} onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2 text-purple-600 dark:text-purple-400 font-bold hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition">
                <LogIn className="w-4 h-4" /> {t('login') || 'Login'}
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
