import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Phone, Plus } from 'lucide-react';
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
    deposit_methods: []
  });
  const [newMethod, setNewMethod] = useState('');

  useEffect(() => {
    const load = async () => {
      const data = await getSettings();
      if (data) {
        setForm({
          admin_bkash: data.admin_bkash || '',
          admin_nagad: data.admin_nagad || '',
          admin_rocket: data.admin_rocket || '',
          deposit_methods: data.deposit_methods || ['bkash', 'nagad', 'rocket']
        });
      }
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

  const handleAddNewMethod = () => {
    if (!newMethod.trim()) return;
    const method = newMethod.trim().toLowerCase();
    if (!form.deposit_methods.includes(method)) {
      setForm(prev => ({ ...prev, deposit_methods: [...prev.deposit_methods, method] }));
    }
    setNewMethod('');
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await updateSettings(form);
    if (res) {
      notifySuccess('Settings Saved Successfully!');
    } else {
      notifyError('Failed to save settings. Please try again.');
    }
    setSaving(false);
  };

  if (loading) return <div className="text-white text-center py-10">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <button onClick={() => navigate('/admin/payment-settings')} className="text-white/80 hover:text-white flex items-center gap-2 mb-4 font-medium"><ArrowLeft className="w-4 h-4"/> Back</button>
      <h1 className="text-2xl font-bold text-white mb-4">Add Money Settings</h1>

      <Card variant="gaming" padding="md" className="space-y-4">
        <h2 className="text-lg font-bold text-white mb-2">Admin Sender Numbers</h2>
        <Input label="bKash Number" leftIcon={Phone} value={form.admin_bkash} onChange={(e) => setForm({...form, admin_bkash: e.target.value})} placeholder="017XXXXXXXX" />
        <Input label="Nagad Number" leftIcon={Phone} value={form.admin_nagad} onChange={(e) => setForm({...form, admin_nagad: e.target.value})} placeholder="017XXXXXXXX" />
        <Input label="Rocket Number" leftIcon={Phone} value={form.admin_rocket} onChange={(e) => setForm({...form, admin_rocket: e.target.value})} placeholder="017XXXXXXXX1" />
      </Card>

      <Card variant="gaming" padding="md" className="space-y-4">
        <h2 className="text-lg font-bold text-white mb-2">Manage Payment Methods</h2>
        
        {/* নতুন মেথড অ্যাড করা */}
        <div className="flex gap-2">
          <Input placeholder="Add new method (e.g. paypal)" value={newMethod} onChange={(e) => setNewMethod(e.target.value)} />
          <Button variant="secondary" onClick={handleAddNewMethod} leftIcon={Plus}>Add</Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
          {form.deposit_methods.map(m => (
            <div key={m} className="flex items-center justify-between bg-gray-800 p-2 rounded-lg border border-gray-700">
              <span className="text-white capitalize text-sm">{m}</span>
              <button onClick={() => handleToggleMethod(m)} className="text-red-500 hover:text-red-400 text-xs font-bold px-2 py-1 bg-red-500/10 rounded">Disable</button>
            </div>
          ))}
          {form.deposit_methods.length === 0 && <p className="text-sm text-gray-500 col-span-3">No methods enabled.</p>}
        </div>
      </Card>

      <Button variant="primary" leftIcon={Save} onClick={handleSave} loading={saving} fullWidth>Save Settings</Button>
    </div>
  );
};
export default AdminAddMoneySettings;
