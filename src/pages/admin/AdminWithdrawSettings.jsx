import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { getSettings, updateSettings } from '../../supabaseClient';
import { useNotifications } from '../../hooks/useNotifications';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const AdminWithdrawSettings = () => {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotifications();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [methods, setMethods] = useState(['bkash', 'nagad', 'rocket']);

  useEffect(() => {
    const load = async () => {
      const data = await getSettings();
      if (data && data.withdraw_methods) setMethods(data.withdraw_methods);
      setLoading(false);
    };
    load();
  }, []);

  const handleToggleMethod = (method) => {
    setMethods(prev => prev.includes(method) ? prev.filter(m => m !== method) : [...prev, method]);
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await updateSettings({ withdraw_methods: methods });
    if (res) notifySuccess('Settings Saved!'); else notifyError('Failed to save');
    setSaving(false);
  };

  if (loading) return <div className="text-white text-center py-10">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <button onClick={() => navigate('/admin/payment-settings')} className="text-white/80 hover:text-white flex items-center gap-2 mb-4"><ArrowLeft className="w-4 h-4"/> Back</button>
      <h1 className="text-2xl font-bold text-white mb-4">Withdraw Settings</h1>

      <Card variant="gaming" padding="md" className="space-y-4">
        <h2 className="text-lg font-bold text-white mb-2">Enabled Withdrawal Methods</h2>
        <div className="flex gap-4">
          {['bkash', 'nagad', 'rocket'].map(m => (
            <label key={m} className="flex items-center gap-2 cursor-pointer text-white capitalize">
              <input type="checkbox" checked={methods.includes(m)} onChange={() => handleToggleMethod(m)} className="w-4 h-4 accent-purple-500" /> {m}
            </label>
          ))}
        </div>
      </Card>

      <Button variant="primary" leftIcon={Save} onClick={handleSave} loading={saving} fullWidth>Save Settings</Button>
    </div>
  );
};
export default AdminWithdrawSettings;
