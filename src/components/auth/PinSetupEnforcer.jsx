import React, { useEffect, useState, useRef } from 'react';
import { supabase } from '../../supabaseClient';
import { useAuth } from '../../hooks/useAuth';
import PinSetupModal from './PinSetupModal';

const PinSetupEnforcer = () => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [showPin, setShowPin] = useState(false);
  const [checked, setChecked] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !user?.id || isAdmin) return;
    if (checked) return;

    const checkPin = async () => {
      try {
        const { data } = await supabase
          .from('profiles')
          .select('transaction_pin')
          .eq('id', user.id)
          .single();

        setChecked(true);

        const pin = (data?.transaction_pin || '').trim();
        
        // 🔥 PIN না থাকলে অথবা ডিফল্ট 1234 হলে পপআপ দেখাবে
        const isDefaultPin = pin === '' || pin === '1234';
        
        if (isDefaultPin) {
          timerRef.current = setTimeout(() => setShowPin(true), 5000);
        }
      } catch (err) {
        setChecked(true);
      }
    };
    checkPin();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isAuthenticated, user?.id, isAdmin, checked]);

  useEffect(() => {
    if (!isAuthenticated) {
      setShowPin(false);
      setChecked(false);
      if (timerRef.current) clearTimeout(timerRef.current);
    }
  }, [isAuthenticated]);

  if (!showPin || !user) return null;

  return (
    <PinSetupModal
      isOpen={showPin}
      user={user}
      onSuccess={() => setShowPin(false)}
    />
  );
};

export default PinSetupEnforcer;
