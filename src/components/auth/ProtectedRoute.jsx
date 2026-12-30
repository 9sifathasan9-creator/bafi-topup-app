import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { ROUTES } from '../../utils/constants';

const ProtectedRoute = ({ children, requireAdmin = false, requireGrandAdmin = false }) => {
  const { isAuthenticated, isAdmin, isGrandAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 text-white animate-spin" />
        <p className="text-white/80 text-sm">Checking authentication...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location.pathname }} replace />;
  }

  // 🔒 Grand Admin only pages
  if (requireGrandAdmin && !isGrandAdmin) {
    return <Navigate to={ROUTES.ADMIN_DASHBOARD} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to={ROUTES.USER_DASHBOARD} replace />;
  }

  // 🔥 Approved Admin-দের জন্য বিশেষ কোড চেক বাধ্যতামূলক
  if (isAdmin && !isGrandAdmin && requireAdmin) {
    const specialVerified = sessionStorage.getItem('admin_special_verified');
    const isOnSpecialPage = location.pathname === '/admin/special-check';
    
    if (!specialVerified && !isOnSpecialPage) {
      return <Navigate to="/admin/special-check" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
