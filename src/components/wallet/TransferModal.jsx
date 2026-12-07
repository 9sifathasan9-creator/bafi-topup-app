import React, { useState } from 'react';
import { Send, Mail, DollarSign, ShieldCheck } from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { useNotifications } from '../../hooks/useNotifications';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import VerifyPinModal from '../common/VerifyPinModal';

const TransferModal = ({ isOpen, onClose, balance, onSuccess }) => {
  const { notifySuccess, notifyError } = useNotifications();
  const [email, setEmail] = useState('');
  const [amount, setAmount] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [processing, setProcessing] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const num = Number(amount);
    if (!email.trim()) return notifyError('Email is required');
    if (!num || num < 10) return notifyError('Minimum transfer is ৳10');
    if (num > balance) return notifyError('Insufficient balance');
    setShowPin(true);
  };

  const executeTransfer = async () => {
    setShowPin(false);
    setProcessing(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not logged in');

      const { data, error } = await supabase.rpc('transfer_balance', {
        sender_id: user.id,
        receiver_email: email.trim().toLowerCase(),
        amount: Number(amount)
      });

      if (error) throw error;
      if (data !== 'Success') throw new Error(data);

      notifySuccess(`Successfully transferred ৳${amount} to ${email}`);
      setEmail(''); setAmount('');
      onSuccess(); // রিফ্রেশ ওয়ালেট
      onClose();
    } catch (err) {
      notifyError(err.message || 'Transfer failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title="Transfer Money" size="sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-center mb-4">
            <p className="text-xs text-purple-700 dark:text-purple-300">Available Balance</p>
            <p className="text-2xl font-bold text-purple-800 dark:text-white">৳ {balance.toFixed(2)}</p>
          </div>
          <Input label="Receiver Email" type="email" leftIcon={Mail} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="friend@example.com" required />
          <Input label="Amount (BDT)" type="number" leftIcon={DollarSign} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Min ৳10" required min={10} max={balance} />
          <Button type="submit" variant="primary" leftIcon={Send} loading={processing} fullWidth>Transfer Now</Button>
        </form>
      </Modal>
      <VerifyPinModal isOpen={showPin} onClose={() => setShowPin(false)} onSuccess={executeTransfer} actionText="transfer money" />
    </>
  );
};
export default TransferModal;
