import React, { useState, useEffect } from 'react';
import { Send, DollarSign, Phone } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';
import { getSettings, supabase } from '../../supabaseClient';
import Input from '../ui/Input';
import Button from '../ui/Button';
import VerifyPinModal from '../common/VerifyPinModal';

const WithdrawMoney = ({ balance = 0, onWithdrawRequest, loading = false }) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { notifyError } = useNotifications();
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [settings, setSettings] = useState({ withdraw_methods: [] });

  useEffect(() => {
    const load = async () => {
      const data = await getSettings();
      setSettings(data);
      if (data.withdraw_methods && data.withdraw_methods.length > 0) setMethod(data.withdraw_methods[0].id || data.withdraw_methods[0]);
      
      const { data: prof } = await supabase.from('profiles').select('saved_bkash, saved_nagad').eq('id', user?.id).single();
      if (prof) setAccountNumber(prof.saved_bkash || prof.saved_nagad || '');
    };
    load();
  }, [user]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num < 100) { notifyError('Min: ৳100'); return; }
    if (num > balance) { notifyError(t('insufficientBalance') || 'Insufficient balance'); return; }
    if (!accountNumber.trim()) { notifyError(t('accountNumberRequired') || 'Account number required'); return; }
    setShowPin(true);
  };

  const executeWithdraw = async () => {
    setShowPin(false);
    const updateData = method === 'bkash' ? { saved_bkash: accountNumber } : { saved_nagad: accountNumber };
    await supabase.from('profiles').update(updateData).eq('id', user?.id);
    onWithdrawRequest({ amount: Number(amount), method, accountNumber: accountNumber.trim() });
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg"><p className="text-xs text-purple-700 dark:text-purple-300">Available: <strong>৳{balance.toLocaleString()}</strong></p></div>
        <Input type="number" label="Amount" leftIcon={DollarSign} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" required min={100} max={balance} />
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Withdrawal Method</label>
          <div className="grid grid-cols-3 gap-2">
            {settings.withdraw_methods?.map((m) => {
              const mId = m.id || m;
              const mName = m.name || m;
              const mImg = m.image_url;
              const isSelected = method === mId;
              return (
                <button key={mId} type="button" onClick={() => setMethod(mId)} className={`relative flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${isSelected ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/30 shadow-md' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-purple-300'}`}>
                  {mImg ? (
                    <img src={mImg} alt={mName} className="w-8 h-8 object-contain mb-1 rounded" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-1 text-xs font-bold">{mName.charAt(0)}</div>
                  )}
                  <span className={`text-[10px] font-bold ${isSelected ? 'text-purple-700 dark:text-purple-300' : 'text-gray-600 dark:text-gray-400'}`}>{mName}</span>
                </button>
              );
            })}
          </div>
        </div>

        <Input label="Account Number" leftIcon={Phone} value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} placeholder="01XXXXXXXXX" required />
        <Button type="submit" variant="primary" leftIcon={Send} loading={loading} disabled={!amount || Number(amount) > balance} fullWidth>{t('withdraw') || 'Request Withdrawal'}</Button>
      </form>
      <VerifyPinModal isOpen={showPin} onClose={() => setShowPin(false)} onSuccess={executeWithdraw} actionText="request withdrawal" />
    </>
  );
};
export default WithdrawMoney;
