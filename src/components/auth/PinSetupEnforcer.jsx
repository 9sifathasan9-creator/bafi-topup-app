import React, { useEffect, useState } from 'react';
import { supabase } from '../../supabaseClient';
import { useAuth } from '../../hooks/useAuth';
import PinSetupModal from './PinSetupModal';

const PinSetupEnforcer = () => {
  const { user, isAuthenticated, isAdmin, loading } = useAuth();
  const [showPin, setShowPin] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated || !user?.id) return;
    if (isAdmin) return;

    // একই সেশনে বারবার না দেখাতে sessionStorage ব্যবহার
    const key = `pin_prompt_shown_${user.id}`;
    if (sessionStorage.getItem(key) === 'true') return;

    let cancelled = false;

    const checkAndShow = async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('transaction_pin')
          .eq('id', user.id)
          .single();

        if (cancelled || error) return;

        const pin = (data?.transaction_pin || '').trim();
        const needsPinSetup = pin === '' || pin === '1234';

        if (needsPinSetup) {
          setTimeout(() => {
            if (!cancelled) {
              sessionStorage.setItem(key, 'true');
              setShowPin(true);
            }
          }, 5000);
        }
      } catch (err) {
        console.error('PIN check error:', err);
      }
    };

    checkAndShow();

    return () => { cancelled = true; };
  }, [isAuthenticated, user?.id, isAdmin, loading]);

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
