import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Phone } from 'lucide-react';
import { getSettings, updateSettings } from '../../supabaseClient';
import { useNotifications } from '../../hooks/useNotifications';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const AdminAddMoneySettings = () => {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotifications();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [form, setForm] = useState({
    admin_bkash: '', admin_nagad: '', admin_rocket: '',
    deposit_methods: ['bkash', 'nagad', 'rocket']
  });

  useEffect(() => {
    const load = async () => {
      const data = await getSettings();
      if (data) setForm({
        admin_bkash: data.admin_bkash || '',
        admin_nagad: data.admin_nagad || '',
        admin_rocket: data.admin_rocket || '',
        deposit_methods: data.deposit_methods || ['bkash', 'nagad', 'rocket']
      });
      setLoading(false);
    };
    load();
  }, []);

  const handleToggleMethod = (method) => {
    setForm(prev => ({
      ...prev,
      deposit_methods: prev.deposit_methods.includes(method) 
        ? prev.deposit_methods.filter(m => m !== method)
        : [...prev.deposit_methods, method]
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await updateSettings(form);
    if (res) notifySuccess('Settings Saved!'); else notifyError('Failed to save');
    setSaving(false);
  };

  if (loading) return <div className="text-white text-center py-10">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <button onClick={() => navigate('/admin/payment-settings')} className="text-white/80 hover:text-white flex items-center gap-2 mb-4"><ArrowLeft className="w-4 h-4"/> Back</button>
      <h1 className="text-2xl font-bold text-white mb-4">Add Money Settings</h1>

      <Card variant="gaming" padding="md" className="space-y-4">
        <h2 className="text-lg font-bold text-white mb-2">Admin Sender Numbers</h2>
        <Input label="bKash Number" leftIcon={Phone} value={form.admin_bkash} onChange={(e) => setForm({...form, admin_bkash: e.target.value})} placeholder="017XXXXXXXX" />
        <Input label="Nagad Number" leftIcon={Phone} value={form.admin_nagad} onChange={(e) => setForm({...form, admin_nagad: e.target.value})} placeholder="017XXXXXXXX" />
        <Input label="Rocket Number" leftIcon={Phone} value={form.admin_rocket} onChange={(e) => setForm({...form, admin_rocket: e.target.value})} placeholder="017XXXXXXXX1" />
      </Card>

      <Card variant="gaming" padding="md" className="space-y-4">
        <h2 className="text-lg font-bold text-white mb-2">Enabled Payment Methods</h2>
        <div className="flex gap-4">
          {['bkash', 'nagad', 'rocket'].map(m => (
            <label key={m} className="flex items-center gap-2 cursor-pointer text-white capitalize">
              <input type="checkbox" checked={form.deposit_methods.includes(m)} onChange={() => handleToggleMethod(m)} className="w-4 h-4 accent-purple-500" /> {m}
            </label>
          ))}
        </div>
      </Card>

      <Button variant="primary" leftIcon={Save} onClick={handleSave} loading={saving} fullWidth>Save Settings</Button>
    </div>
  );
};
export default AdminAddMoneySettings;
