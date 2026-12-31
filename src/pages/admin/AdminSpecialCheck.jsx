import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Loader2, ArrowLeft, ShieldCheck, AlertCircle, Clock, KeyRound, UserCheck, Save } from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { ROUTES } from '../../utils/constants';
import { useNotifications } from '../../hooks/useNotifications';
import { useAuth } from '../../hooks/useAuth';
import { getDeviceToken } from '../../utils/deviceToken';

const AdminSpecialCheck = () => {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotifications();
  const { isGrandAdmin } = useAuth();
  
  const [step, setStep] = useState('loading');
  const [userEmail, setUserEmail] = useState('');
  const [deviceToken, setDeviceToken] = useState('');
  const [adminRecord, setAdminRecord] = useState(null);
  const [isNewDevice, setIsNewDevice] = useState(false);
  
  const [specialCode, setSpecialCode] = useState('');
  const [specialError, setSpecialError] = useState('');
  const [specialLoading, setSpecialLoading] = useState(false);
  
  const [personalPin, setPersonalPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [personalError, setPersonalError] = useState('');
  const [personalLoading, setPersonalLoading] = useState(false);
  
  const [expiresAt, setExpiresAt] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  
  const specialInputRef = useRef(null);
  const personalInputRef = useRef(null);

  useEffect(() => {
    if (isGrandAdmin) navigate('/admin', { replace: true });
  }, [isGrandAdmin, navigate]);

  useEffect(() => {
    loadAdminStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!expiresAt) return;
    const tick = () => setTimeLeft(Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000)));
    tick();
    const i = setInterval(tick, 1000);
    return () => clearInterval(i);
  }, [expiresAt]);

  useEffect(() => {
    if (step === 'special_code') setTimeout(() => specialInputRef.current?.focus(), 200);
    if (step === 'enter_personal' || step === 'set_personal') setTimeout(() => personalInputRef.current?.focus(), 200);
  }, [step]);

  const loadAdminStatus = async () => {
    const device = getDeviceToken();
    setDeviceToken(device);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email) { navigate(ROUTES.ADMIN_LOGIN, { replace: true }); return; }
    setUserEmail(user.email);

    const { data: record, error } = await supabase
      .from('approved_admins')
      .select('*')
      .eq('email', user.email)
      .eq('is_active', true)
      .single();

    if (error || !record) {
      notifyError('You are not an approved admin.');
      await supabase.auth.signOut();
      navigate(ROUTES.ADMIN_LOGIN, { replace: true });
      return;
    }

    setAdminRecord(record);
    if (record.access_code_expires_at) setExpiresAt(new Date(record.access_code_expires_at));

    const tokens = record.device_tokens || [];
    const deviceKnown = tokens.includes(device);
    const personalSet = record.personal_code_set === true;
    setIsNewDevice(!deviceKnown);

    if (deviceKnown && personalSet) {
      setStep('enter_personal');
    } else {
      setStep('special_code');
    }
  };

  const handleSpecialVerify = async (e) => {
    e.preventDefault();
    setSpecialError('');
    if (!specialCode.trim()) return;
    setSpecialLoading(true);
    try {
      const { data, error } = await supabase.rpc('verify_admin_access_code', {
        p_email: userEmail,
        p_code: specialCode.trim()
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      if (data?.success) {
        notifySuccess('Special code verified!');
        setSpecialCode('');
        if (adminRecord?.personal_code_set) {
          setStep('enter_personal');
        } else {
          setStep('set_personal');
        }
      }
    } catch (err) {
      setSpecialError(err.message || 'Invalid code');
    } finally {
      setSpecialLoading(false);
    }
  };

  const handleSetPersonal = async (e) => {
    e.preventDefault();
    setPersonalError('');
    if (personalPin.length < 4) { setPersonalError('PIN must be at least 4 characters'); return; }
    if (personalPin !== confirmPin) { setPersonalError('PINs do not match'); return; }
    setPersonalLoading(true);
    try {
      const { data, error } = await supabase.rpc('set_admin_personal_code', {
        p_email: userEmail,
        p_pin: personalPin
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      
      await supabase.rpc('add_admin_device_token', {
        p_email: userEmail,
        p_device_token: deviceToken
      });
      
      sessionStorage.setItem('admin_special_verified', 'true');
      notifySuccess('Setup complete! Welcome to admin panel.');
      navigate('/admin', { replace: true });
    } catch (err) {
      setPersonalError(err.message || 'Failed to set personal code');
    } finally {
      setPersonalLoading(false);
    }
  };

  const handleVerifyPersonal = async (e) => {
    e.preventDefault();
    setPersonalError('');
    if (!personalPin.trim()) return;
    setPersonalLoading(true);
    try {
      const { data, error } = await supabase.rpc('verify_admin_personal_code', {
        p_email: userEmail,
        p_pin: personalPin
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      await supabase.rpc('add_admin_device_token', {
        p_email: userEmail,
        p_device_token: deviceToken
      });

      sessionStorage.setItem('admin_special_verified', 'true');
      notifySuccess('Welcome back!');
      navigate('/admin', { replace: true });
    } catch (err) {
      setPersonalError(err.message || 'Invalid personal code');
      setPersonalPin('');
    } finally {
      setPersonalLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    sessionStorage.removeItem('admin_special_verified');
    navigate(ROUTES.ADMIN_LOGIN, { replace: true });
  };

  const formatTime = (s) => {
    if (s <= 0) return 'Expired';
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m > 0 ? `${m}m ${r}s` : `${r}s`;
  };

  if (step === 'loading') {
    return <div className="min-h-screen flex items-center justify-center bg-gray-900"><Loader2 className="w-8 h-8 text-purple-500 animate-spin" /></div>;
  }

  if (step === 'special_code') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-950 to-gray-900 px-4">
        <div className="max-w-md w-full bg-gray-800/80 backdrop-blur-md rounded-3xl p-8 border border-purple-500/30 shadow-2xl text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-5 shadow-lg shadow-purple-500/40">
            <KeyRound className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Grand Admin Verification</h1>
          <p className="text-gray-400 text-sm mb-1">Hello <strong className="text-purple-400">{adminRecord?.full_name || userEmail}</strong></p>
          <p className="text-gray-500 text-xs mb-6">
            {isNewDevice ? 'New device detected. Ask Grand Admin for an access code.' : 'First-time setup. Ask Grand Admin for an access code.'}
          </p>

          {expiresAt && (
            <div className={`flex items-center justify-center gap-2 mb-4 px-3 py-2 rounded-lg ${timeLeft > 0 ? 'bg-green-500/10 border border-green-500/30 text-green-400' : 'bg-red-500/10 border border-red-500/30 text-red-400'}`}>
              <Clock className="w-4 h-4" />
              <span className="text-xs font-bold">
                {timeLeft > 0 ? `Code valid for: ${formatTime(timeLeft)}` : 'Code expired — request a new one'}
              </span>
            </div>
          )}

          {specialError && (
            <div className="mb-4 bg-red-500/10 border border-red-500/30 rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <span className="text-red-300 text-xs text-left">{specialError}</span>
            </div>
          )}

          <form onSubmit={handleSpecialVerify} className="space-y-4">
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                ref={specialInputRef}
                type="text"
                value={specialCode}
                onChange={(e) => setSpecialCode(e.target.value.toUpperCase())}
                placeholder="Code from Grand Admin"
                autoComplete="off"
                className="w-full pl-10 pr-4 py-3.5 bg-gray-900 border-2 border-gray-600 rounded-xl text-center text-lg font-bold font-mono tracking-widest text-white outline-none focus:border-purple-500 transition"
                disabled={specialLoading}
              />
            </div>
            <button type="submit" disabled={specialLoading || !specialCode.trim()}
              className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90 text-white font-bold rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50">
              {specialLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><ShieldCheck className="w-5 h-5" /> Verify</>}
            </button>
          </form>

          <button onClick={handleLogout} className="mt-6 text-xs text-gray-400 hover:text-white flex items-center justify-center gap-1 mx-auto">
            <ArrowLeft className="w-3 h-3" /> Logout
          </button>
        </div>
      </div>
    );
  }

  if (step === 'set_personal') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-950 to-gray-900 px-4">
        <div className="max-w-md w-full bg-gray-800/80 backdrop-blur-md rounded-3xl p-8 border border-green-500/30 shadow-2xl text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-green-600 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-5 shadow-lg">
            <Save className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Set Your Personal Code</h1>
          <p className="text-gray-400 text-sm mb-1">One-time setup</p>
          <p className="text-gray-500 text-xs mb-6">You'll need this every time you log in. Choose something easy to remember.</p>

          {personalError && (
            <div className="mb-4 bg-red-500/10 border border-red-500/30 rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <span className="text-red-300 text-xs text-left">{personalError}</span>
            </div>
          )}

          <form onSubmit={handleSetPersonal} className="space-y-3">
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input ref={personalInputRef} type="password" value={personalPin} onChange={(e) => setPersonalPin(e.target.value)}
                placeholder="Personal code (min 4 chars)" autoComplete="new-password"
                className="w-full pl-10 pr-4 py-3.5 bg-gray-900 border-2 border-gray-600 rounded-xl text-center text-lg font-bold font-mono text-white outline-none focus:border-green-500 transition" disabled={personalLoading} />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input type="password" value={confirmPin} onChange={(e) => setConfirmPin(e.target.value)}
                placeholder="Confirm personal code" autoComplete="new-password"
                className="w-full pl-10 pr-4 py-3.5 bg-gray-900 border-2 border-gray-600 rounded-xl text-center text-lg font-bold font-mono text-white outline-none focus:border-green-500 transition" disabled={personalLoading} />
            </div>
            <button type="submit" disabled={personalLoading || !personalPin || !confirmPin}
              className="w-full py-3.5 bg-gradient-to-r from-green-600 to-emerald-600 hover:opacity-90 text-white font-bold rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50">
              {personalLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> Save & Continue</>}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // enter_personal
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-950 to-gray-900 px-4">
      <div className="max-w-md w-full bg-gray-800/80 backdrop-blur-md rounded-3xl p-8 border border-blue-500/30 shadow-2xl text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-full flex items-center justify-center mx-auto mb-5 shadow-lg">
          <UserCheck className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Welcome Back, Admin</h1>
        <p className="text-gray-400 text-sm mb-1">Hello <strong className="text-purple-400">{adminRecord?.full_name || userEmail}</strong></p>
        <p className="text-gray-500 text-xs mb-6">Enter your personal code to continue</p>

        {personalError && (
          <div className="mb-4 bg-red-500/10 border border-red-500/30 rounded-lg p-3 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <span className="text-red-300 text-xs text-left">{personalError}</span>
          </div>
        )}

        <form onSubmit={handleVerifyPersonal} className="space-y-4">
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input ref={personalInputRef} type="password" value={personalPin} onChange={(e) => setPersonalPin(e.target.value)}
              placeholder="Enter your personal code" autoComplete="current-password"
              className="w-full pl-10 pr-4 py-3.5 bg-gray-900 border-2 border-gray-600 rounded-xl text-center text-lg font-bold font-mono text-white outline-none focus:border-blue-500 transition" disabled={personalLoading} />
          </div>
          <button type="submit" disabled={personalLoading || !personalPin}
            className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:opacity-90 text-white font-bold rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50">
            {personalLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><UserCheck className="w-5 h-5" /> Verify & Enter</>}
          </button>
        </form>

        <button onClick={handleLogout} className="mt-6 text-xs text-gray-400 hover:text-white flex items-center justify-center gap-1 mx-auto">
          <ArrowLeft className="w-3 h-3" /> Logout
        </button>
      </div>
    </div>
  );
};

export default AdminSpecialCheck;
