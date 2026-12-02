import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Phone, Plus, Trash2, Upload } from 'lucide-react';
import { getSettings, updateSettings, uploadImage } from '../../supabaseClient';
import { useNotifications } from '../../hooks/useNotifications';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';

const AdminAddMoneySettings = () => {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotifications();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [form, setForm] = useState({ payment_number: '', deposit_methods: [] });
  const [modalOpen, setModalOpen] = useState(false);
  const [newMethod, setNewMethod] = useState({ name: '', image_url: '' });
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      const data = await getSettings();
      if (data) {
        const formattedMethods = (data.deposit_methods || ['bkash', 'nagad', 'rocket']).map(m => {
          if (typeof m === 'string') return { id: m, name: m, image_url: '' };
          return m;
        });
        setForm({
          payment_number: data.payment_number || '017XXXXXXXX',
          deposit_methods: formattedMethods
        });
      }
      setLoading(false);
    };
    load();
  }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const url = await uploadImage(file, 'methods');
    if (url) setNewMethod(prev => ({ ...prev, image_url: url }));
    else notifyError('Upload failed');
    setUploading(false);
  };

  const handleAddMethod = () => {
    if (!newMethod.name.trim()) return;
    const methodObj = { id: newMethod.name.trim().toLowerCase(), name: newMethod.name.trim(), image_url: newMethod.image_url };
    if (!form.deposit_methods.find(m => m.id === methodObj.id)) {
      setForm(prev => ({ ...prev, deposit_methods: [...prev.deposit_methods, methodObj] }));
    }
    setModalOpen(false); setNewMethod({ name: '', image_url: '' });
  };

  const handleRemoveMethod = (id) => {
    setForm(prev => ({ ...prev, deposit_methods: prev.deposit_methods.filter(m => m.id !== id) }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await updateSettings(form);
      if (res) notifySuccess('Settings Saved Successfully!'); 
      else notifyError('Failed to save settings. Check Supabase RLS.');
    } catch (err) {
      notifyError('Error: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-white text-center py-10">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <button onClick={() => navigate('/admin/payment-settings')} className="text-white/80 hover:text-white flex items-center gap-2 mb-4 font-medium"><ArrowLeft className="w-4 h-4"/> Back</button>
      <h1 className="text-2xl font-bold text-white mb-4">Add Money Settings</h1>

      <Card variant="gaming" padding="md" className="space-y-4">
        <h2 className="text-lg font-bold text-white mb-2">Admin Payment Number</h2>
        <p className="text-xs text-gray-400 mb-2">This number will be shown for all methods.</p>
        <Input label="bKash/Nagad/Rocket Number" leftIcon={Phone} value={form.payment_number} onChange={(e) => setForm({...form, payment_number: e.target.value})} placeholder="017XXXXXXXX" />
      </Card>

      <Card variant="gaming" padding="md" className="space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-bold text-white">Manage Payment Methods</h2>
          <Button variant="primary" size="sm" leftIcon={Plus} onClick={() => setModalOpen(true)}>Add New</Button>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
          {form.deposit_methods.map(m => (
            <div key={m.id} className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 shadow-lg bg-gray-900 group flex flex-col items-center justify-center">
              {m.image_url ? <img src={m.image_url} className="absolute inset-0 w-full h-full object-cover" /> : <span className="text-4xl mb-2">{m.name ? m.name.charAt(0).toUpperCase() : '?'}</span>}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <span className="text-white font-bold capitalize z-10">{m.name}</span>
              </div>
              <button onClick={() => handleRemoveMethod(m.id)} className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition z-20"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      </Card>

      <Button variant="primary" leftIcon={Save} onClick={handleSave} loading={saving} fullWidth>Save Settings</Button>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Payment Method">
        <div className="space-y-4">
          <Input label="Method Name (e.g. bKash, PayPal)" value={newMethod.name} onChange={(e) => setNewMethod({ ...newMethod, name: e.target.value })} />
          
          <div>
            <label className="block text-sm text-gray-300 mb-1">Method Logo (Optional)</label>
            <div className="flex gap-2">
              <Input value={newMethod.image_url} onChange={(e) => setNewMethod({ ...newMethod, image_url: e.target.value })} placeholder="Image URL" />
              <Button variant="secondary" onClick={() => fileInputRef.current?.click()} loading={uploading} leftIcon={Upload}>Upload</Button>
              <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
            </div>
            {newMethod.image_url && <img src={newMethod.image_url} className="h-16 mt-2 rounded object-contain bg-white" />}
          </div>
          
          <div className="flex gap-3 mt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)} fullWidth>Cancel</Button>
            <Button variant="primary" onClick={handleAddMethod} fullWidth>Add</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
export default AdminAddMoneySettings;
