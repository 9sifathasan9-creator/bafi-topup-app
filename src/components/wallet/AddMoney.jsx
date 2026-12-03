import React, { useState, useEffect } from 'react';
import { Send, DollarSign, Phone, Hash } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useNotifications } from '../../hooks/useNotifications';
import { getSettings } from '../../supabaseClient';
import Input from '../ui/Input';
import Button from '../ui/Button';

const AddMoney = ({ onSubmitRequest, loading = false }) => {
  const { t } = useLanguage();
  const { notifyError } = useNotifications();
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('');
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  const [settings, setSettings] = useState({ payment_number: '017XXXXXXXX', deposit_methods: [] });

  useEffect(() => {
    const load = async () => {
      const data = await getSettings();
      setSettings(data);
      if (data.deposit_methods && data.deposit_methods.length > 0) {
        setMethod(data.deposit_methods[0].id || data.deposit_methods[0]);
      }
    };
    load();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || Number(amount) < 10) { notifyError('Min: ৳10'); return; }
    if (!senderNumber.trim() || !trxId.trim()) { notifyError('Sender number and TrxID are required'); return; }
    onSubmitRequest({ amount: Number(amount), method, senderNumber: senderNumber.trim(), trxId: trxId.trim() });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-200 dark:border-purple-800 text-center">
        <p className="text-xs text-purple-700 dark:text-purple-300 font-bold mb-1">Send Money To:</p>
        <p className="text-xl font-black text-purple-800 dark:text-white font-mono tracking-wider">{settings.payment_number}</p>
        <p className="text-[10px] text-purple-600 dark:text-purple-400 mt-1">(bKash/Nagad/Rocket Personal)</p>
      </div>

      <Input type="number" label="Amount (BDT)" leftIcon={DollarSign} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 500" required min={10} />
      
      <div className="grid grid-cols-2 gap-2">
        {settings.deposit_methods?.map((m) => {
          const mId = m.id || m;
          const mName = m.name || m;
          return (
            <button key={mId} type="button" onClick={() => setMethod(mId)} className={`py-2 rounded-lg font-bold text-sm border-2 transition ${method === mId ? 'border-purple-500 bg-purple-50 text-purple-700' : 'border-gray-200 text-gray-600'}`}>
              {mName}
            </button>
          );
        })}
      </div>

      <Input label="Sender Number" leftIcon={Phone} value={senderNumber} onChange={(e) => setSenderNumber(e.target.value)} placeholder="01XXXXXXXXX" required />
      <Input label="Transaction ID (TrxID)" leftIcon={Hash} value={trxId} onChange={(e) => setTrxId(e.target.value.toUpperCase())} placeholder="e.g. 8N7A2B3C4D" required />

      <Button type="submit" variant="primary" leftIcon={Send} loading={loading} fullWidth>Submit Request</Button>
    </form>
  );
};
export default AddMoney;
