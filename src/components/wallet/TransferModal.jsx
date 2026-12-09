import React, { useState } from 'react';
import { Send, User, DollarSign, Hash } from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { useNotifications } from '../../hooks/useNotifications';
import { useWallet } from '../../hooks/useWallet';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import VerifyPinModal from '../common/VerifyPinModal';

const TransferModal = ({ isOpen, onClose }) => {
  const { notifySuccess, notifyError } = useNotifications();
  const { balance, refresh } = useWallet();
  const [receiver, setReceiver] = useState('');
  const [amount, setAmount] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleTransfer = (e) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!receiver.trim()) return notifyError('Receiver Email or ID required');
    if (!numAmount || numAmount < 10) return notifyError('Minimum transfer is ৳10');
    if (numAmount > balance) return notifyError('Insufficient balance');
    setShowPin(true);
  };

  const executeTransfer = async () => {
    setShowPin(false);
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data, error } = await supabase.rpc('transfer_balance', {
        p_sender_id: user.id,
        p_receiver_identifier: receiver.trim().toLowerCase(),
        p_amount: Number(amount)
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      notifySuccess({
        en: `Dear Customer, you have successfully transferred ৳${amount} to ${receiver}. Thank you for using BAFI Topup.`,
        bn: `প্রিয় গ্রাহক, আপনি সফলভাবে ৳${amount} টাকা ${receiver}-এ পাঠিয়েছেন। বাফি টপআপ ব্যবহার করার জন্য ধন্যবাদ।`
      });
      await refresh();
      onClose();
      setReceiver(''); setAmount('');
    } catch (err) {
      notifyError(err.message || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title="Transfer Balance">
        <form onSubmit={handleTransfer} className="space-y-4">
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg text-xs font-bold text-center">
            Available Balance: ৳{balance.toLocaleString()}
          </div>
          
          <Input label="Receiver Email or BAFI-ID" leftIcon={User} value={receiver} onChange={(e) => setReceiver(e.target.value)} placeholder="Email or BAFI-ID (e.g. BAFI-A1B2C3)" required />
          <Input type="number" label="Amount (BDT)" leftIcon={DollarSign} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Min 10" required min={10} max={balance} />
          
          <Button type="submit" variant="primary" leftIcon={Send} loading={loading} fullWidth>Transfer Now</Button>
        </form>
      </Modal>

      <VerifyPinModal isOpen={showPin} onClose={() => setShowPin(false)} onSuccess={executeTransfer} actionText="transfer money" />
    </>
  );
};
export default TransferModal;
