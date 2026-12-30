import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Loader2, ArrowLeft, RefreshCw } from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { ROUTES } from '../../utils/constants';
import { useNotifications } from '../../hooks/useNotifications';
import { useAuth } from '../../hooks/useAuth';

const Admin2FA = () => {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotifications();
  const { user } = useAuth();
  const [otp, setOtp] = useState(['', '', '', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(true);
  const [canResend, setCanResend] = useState(false);
  const [timer, setTimer] = useState(60);
  const [userEmail, setUserEmail] = useState('');
  const inputRefs = useRef([]);
  const hasSentOTP = useRef(false);

  // Current user এর email বের করা
  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user: u } } = await supabase.auth.getUser();
      if (u?.email) setUserEmail(u.email);
    };
    fetchUser();
  }, [user]);

  const sendOTP = async () => {
    if (!userEmail) return;
    setSending(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: userEmail,
        options: { shouldCreateUser: false }
      });
      if (error) throw error;
      notifySuccess('OTP sent to your email!');
      setTimer(60);
      setCanResend(false);
    } catch (err) {
      notifyError('Failed to send OTP: ' + err.message);
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (!userEmail) return;
    if (hasSentOTP.current) return;
    hasSentOTP.current = true;
    sendOTP();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userEmail]);

  useEffect(() => {
    if (timer <= 0) { setCanResend(true); return; }
    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) { setCanResend(true); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (index, value) => {
    if (value && !/^\d$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 7) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length !== 8) return notifyError('Enter full 8-digit code');
    setLoading(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email: userEmail,
        token: code,
        type: 'email'
      });
      if (error) throw error;
      notifySuccess('2FA Verified Successfully!');
      
      // 🔥 Grand Admin vs Approved Admin রিডাইরেক্ট
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      const adminEmail = import.meta.env.VITE_ADMIN_EMAIL;
      
      if (currentUser?.email === adminEmail) {
        // Grand Admin সরাসরি ড্যাশবোর্ডে
        navigate(ROUTES.ADMIN_DASHBOARD, { replace: true });
      } else {
        // Approved Admin — বিশেষ কোড চেক পেজে
        navigate('/admin/special-check', { replace: true });
      }
    } catch (err) {
      notifyError('Invalid OTP code');
      setOtp(['', '', '', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="max-w-md w-full bg-gray-800 rounded-2xl p-8 border border-gray-700 shadow-2xl text-center">
        <div className="w-16 h-16 bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
          <Shield className="w-8 h-8 text-purple-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Admin Security Check</h2>
        <p className="text-gray-400 text-sm mb-1">
          {sending ? 'Sending OTP to your email...' : 'Enter the 8-digit code sent to'}
        </p>
        <p className="text-purple-400 font-semibold text-sm mb-6 break-all">{userEmail}</p>
        <form onSubmit={handleVerify}>
          <div className="flex justify-center gap-1 sm:gap-2 mb-6">
            {otp.map((digit, index) => (
              <input key={index} ref={el => inputRefs.current[index] = el} type="text" inputMode="numeric" maxLength={1} value={digit} onChange={(e) => handleChange(index, e.target.value)} onKeyDown={(e) => handleKeyDown(index, e)} className="w-8 sm:w-10 h-12 text-center text-lg sm:text-xl font-bold bg-gray-900 border-2 border-gray-600 rounded-lg focus:border-purple-500 text-white outline-none" disabled={loading || sending} />
            ))}
          </div>
          <button type="submit" disabled={loading || sending || otp.join('').length !== 8} className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50 mb-3">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify & Enter'}
          </button>
        </form>
        <button onClick={sendOTP} disabled={!canResend || sending} className="text-xs text-purple-400 hover:text-purple-300 flex items-center justify-center gap-1 mt-2 w-full disabled:opacity-40">
          <RefreshCw className={`w-3 h-3 ${sending ? 'animate-spin' : ''}`} />
          {canResend ? 'Resend OTP' : `Resend in ${timer}s`}
        </button>
        <button onClick={() => navigate(ROUTES.ADMIN_LOGIN)} className="text-sm text-gray-400 hover:text-white flex items-center justify-center gap-1 mt-4 w-full">
          <ArrowLeft className="w-4 h-4" /> Back to Login
        </button>
      </div>
    </div>
  );
};
export default Admin2FA;
