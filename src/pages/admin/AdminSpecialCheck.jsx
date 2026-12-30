import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Loader2, ArrowLeft, ShieldCheck, AlertCircle, Clock } from 'lucide-react';
import { supabase, ADMIN_EMAIL } from '../../supabaseClient';
import { ROUTES } from '../../utils/constants';
import { useNotifications } from '../../hooks/useNotifications';
import { useAuth } from '../../hooks/useAuth';

const AdminSpecialCheck = () => {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotifications();
  const { isGrandAdmin } = useAuth();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [adminInfo, setAdminInfo] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const inputRef = useRef(null);

  // Grand Admin সরাসরি ড্যাশবোর্ডে যাবে
  useEffect(() => {
    if (isGrandAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [isGrandAdmin, navigate]);

  // Current user এর email ও admin info লোড করা
  useEffect(() => {
    const loadInfo = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.email) {
        navigate(ROUTES.ADMIN_LOGIN, { replace: true });
        return;
      }
      setUserEmail(user.email);

      const { data } = await supabase
        .from('approved_admins')
        .select('id, full_name, access_code_expires_at')
        .eq('email', user.email)
        .eq('is_active', true)
        .single();

      if (!data) {
        notifyError('You are not an approved admin.');
        navigate(ROUTES.ADMIN_LOGIN, { replace: true });
        return;
      }

      setAdminInfo(data);
      if (data.access_code_expires_at) {
        setExpiresAt(new Date(data.access_code_expires_at));
      }
    };
    loadInfo();
  }, [navigate, notifyError]);

  // Countdown timer
  useEffect(() => {
    if (!expiresAt) return;
    
    const updateTimer = () => {
      const now = Date.now();
      const diff = Math.max(0, Math.floor((expiresAt.getTime() - now) / 1000));
      setTimeLeft(diff);
    };
    
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setError('');
    setLoading(true);
    try {
      const { data, error: rpcError } = await supabase.rpc('verify_admin_access_code', {
        p_email: userEmail,
        p_code: code.trim()
      });

      if (rpcError) throw rpcError;
      if (data?.error) throw new Error(data.error);

      if (data?.success) {
        // সেশন স্টোরেজে ফ্ল্যাগ সেট করা - যাতে এই সেশনে আর চেক না হয়
        sessionStorage.setItem('admin_special_verified', 'true');
        notifySuccess('Access granted!');
        navigate('/admin', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Invalid access code');
      notifyError(err.message || 'Invalid access code');
      setCode('');
      inputRef.current?.focus();
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (sec) => {
    if (sec <= 0) return 'Expired';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-950 to-gray-900 px-4">
      <div className="max-w-md w-full bg-gray-800/80 backdrop-blur-md rounded-3xl p-8 border border-purple-500/30 shadow-2xl text-center">
        
        <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-5 shadow-lg shadow-purple-500/40">
          <ShieldCheck className="w-10 h-10 text-white" />
        </div>
        
        <h1 className="text-2xl font-bold text-white mb-2">Grand Admin Verification</h1>
        <p className="text-gray-400 text-sm mb-1">
          Hello <strong className="text-purple-400">{adminInfo?.full_name || userEmail}</strong>
        </p>
        <p className="text-gray-500 text-xs mb-6">
          Enter the special access code provided by the Grand Admin
        </p>

        {expiresAt && (
          <div className={`flex items-center justify-center gap-2 mb-4 px-3 py-2 rounded-lg ${timeLeft > 0 ? 'bg-green-500/10 border border-green-500/30 text-green-400' : 'bg-red-500/10 border border-red-500/30 text-red-400'}`}>
            <Clock className="w-4 h-4" />
            <span className="text-xs font-bold">
              {timeLeft > 0 ? `Code valid for: ${formatTime(timeLeft)}` : 'Code expired — request a new one'}
            </span>
          </div>
        )}

        {error && (
          <div className="mb-4 bg-red-500/10 border border-red-500/30 rounded-lg p-3 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <span className="text-red-300 text-xs text-left">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-300 mb-2 text-left">
              Access Code
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                ref={inputRef}
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Enter code"
                autoFocus
                autoComplete="off"
                className="w-full pl-10 pr-4 py-3.5 bg-gray-900 border-2 border-gray-600 rounded-xl text-center text-xl font-bold font-mono tracking-widest text-white outline-none focus:border-purple-500 transition"
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90 text-white font-bold rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><ShieldCheck className="w-5 h-5" /> Verify & Access</>}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-gray-700">
          <p className="text-[10px] text-gray-500 mb-3">
            This is an additional security layer for approved admins. Contact Grand Admin if you need a code.
          </p>
          <button
            onClick={async () => { await supabase.auth.signOut(); navigate(ROUTES.ADMIN_LOGIN, { replace: true }); }}
            className="text-xs text-gray-400 hover:text-white flex items-center justify-center gap-1 mx-auto"
          >
            <ArrowLeft className="w-3 h-3" /> Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminSpecialCheck;
