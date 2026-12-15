import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, AlertCircle, Eye, EyeOff, Loader2, User, Phone, Hash } from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { useLanguage } from '../../context/LanguageContext';
import { ROUTES } from '../../utils/constants';
import { isValidName, isValidPhone, isValidPassword } from '../../utils/validators';
import PinSetupModal from './PinSetupModal';

const STRICT_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const Login = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [transactionPin, setTransactionPin] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState('');
  const [error, setError] = useState('');
  const [needsPinSetup, setNeedsPinSetup] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');

    if (!STRICT_EMAIL_REGEX.test(email.trim())) { setError('Please enter a valid email'); return; }
    if (mode === 'register') {
      if (!isValidName(fullName)) { setError('Please enter your full name'); return; }
      if (!isValidPhone(phone)) { setError('Please enter a valid phone number'); return; }
      if (!isValidPassword(password)) { setError('Password must be at least 6 characters'); return; }
      if (transactionPin.length !== 4 || !/^\d+$/.test(transactionPin)) { setError('Transaction PIN must be exactly 4 digits'); return; }
    }

    setLoading(true);

    if (mode === 'login') {
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
      if (authError || !data.user) { setError(authError.message || 'Invalid credentials'); setLoading(false); return; }

      const { data: profile, error: profileError } = await supabase.from('profiles').select('transaction_pin').eq('id', data.user.id).single();
      setLoading(false);

      if (!profileError && (!profile?.transaction_pin || profile.transaction_pin.trim() === '')) {
        setCurrentUser(data.user);
        setNeedsPinSetup(true);
        return;
      }
      redirectUser(data.user);
    } else {
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(), password,
        options: { data: { full_name: fullName.trim(), phone: phone.trim(), transaction_pin: transactionPin } }
      });
      setLoading(false);
      if (authError) { setError(authError.message); return; }
      if (data.session) { navigate(ROUTES.USER_DASHBOARD, { replace: true }); } 
      else { navigate(ROUTES.LOGIN, { replace: true }); setError('Please check your email to confirm your account.'); }
    }
  };

  const redirectUser = (userObj) => {
    const adminEmail = import.meta.env.VITE_ADMIN_EMAIL;
    if (userObj.email === adminEmail) {
      navigate('/admin/2fa', { replace: true }); // 2FA পেজে পাঠানো
    } else {
      navigate(ROUTES.USER_DASHBOARD, { replace: true });
    }
  };

  const handleSocialLogin = async (provider) => {
    setSocialLoading(provider); setError('');
    const { error } = await supabase.auth.signInWithOAuth({ provider: provider, options: { redirectTo: `${window.location.origin}/user` } });
    if (error) { setError(error.message); setSocialLoading(''); }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      {needsPinSetup && currentUser && (<PinSetupModal isOpen={needsPinSetup} user={currentUser} onSuccess={() => { setNeedsPinSetup(false); redirectUser(currentUser); }} />)}
      <div className="gaming-card w-full max-w-md p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-purple-500/30 p-1"><img src="/icon-192.png" alt="BAFI Topup" className="w-full h-full rounded-xl object-cover" /></div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
        </div>
        <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl mb-2">
          <button onClick={() => { setMode('login'); setError(''); }} className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${mode === 'login' ? 'bg-white dark:bg-gray-700 text-purple-600 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}>Log In / লগ ইন</button>
          <button onClick={() => { setMode('register'); setError(''); }} className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${mode === 'register' ? 'bg-white dark:bg-gray-700 text-purple-600 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}>Sign Up / সাইন আপ</button>
        </div>
        {error && (<div className="mb-4 bg-red-50 dark:bg-red-900/30 border-l-4 border-red-500 p-3 rounded-lg"><div className="flex items-start gap-2"><AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" /><span className="text-red-700 dark:text-red-200 text-xs">{error}</span></div></div>)}
        <form onSubmit={handleAuth} className="space-y-4">
          {mode === 'register' && (
            <>
              <div><label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name / পূর্ণ নাম</label><div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="John Doe" className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm text-gray-800 dark:text-white" required disabled={loading} /></div></div>
              <div><label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Phone Number / ফোন নম্বর</label><div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm text-gray-800 dark:text-white" required disabled={loading} /></div></div>
              <div><label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">4-Digit Transaction PIN</label><div className="relative"><Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type="password" maxLength={4} value={transactionPin} onChange={(e) => setTransactionPin(e.target.value.replace(/\D/g, ''))} placeholder="••••" className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm text-gray-800 dark:text-white tracking-widest" required disabled={loading} /></div></div>
            </>
          )}
          <div><label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Email / ইমেইল</label><div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm text-gray-800 dark:text-white" required disabled={loading} /></div></div>
          <div><label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Password / পাসওয়ার্ড</label><div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full pl-9 pr-10 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm text-gray-800 dark:text-white" required disabled={loading} /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div></div>
          <button type="submit" disabled={loading} className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-lg hover:shadow-lg transition flex items-center justify-center gap-2 text-sm mt-2">{loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : mode === 'login' ? 'Log In / লগ ইন' : 'Sign Up / সাইন আপ'}</button>
        </form>
      </div>
    </div>
  );
};
export default Login;
