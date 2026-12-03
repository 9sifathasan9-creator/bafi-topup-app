import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Trash2, Link as LinkIcon } from 'lucide-react';
import { getSettings, updateSettings } from '../../supabaseClient';
import { useNotifications } from '../../hooks/useNotifications';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';

const AdminHelpSettings = () => {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotifications();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apps, setApps] = useState([]);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [newApp, setNewApp] = useState({ name: '', icon: '', deep_link: '', web_link: '' });

  useEffect(() => {
    const load = async () => {
      const data = await getSettings();
      if (data && data.help_apps) setApps(data.help_apps);
      setLoading(false);
    };
    load();
  }, []);

  const handleAddApp = () => {
    if (!newApp.name.trim()) return;
    setApps([...apps, newApp]);
    setModalOpen(false); setNewApp({ name: '', icon: '', deep_link: '', web_link: '' });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await updateSettings({ help_apps: apps });
      if (res) notifySuccess('Help Settings Saved!');
      else notifyError('Failed to save');
    } catch (err) { notifyError(err.message); } finally { setSaving(false); }
  };

  if (loading) return <div className="text-white text-center py-10">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <button onClick={() => navigate(-1)} className="text-white/80 hover:text-white flex items-center gap-2 mb-4 font-medium"><ArrowLeft className="w-4 h-4"/> Back</button>
      <h1 className="text-2xl font-bold text-white mb-4">Help App Settings</h1>

      <Card variant="gaming" padding="md" className="space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-bold text-white">Manage Help Apps</h2>
          <Button variant="primary" size="sm" leftIcon={Plus} onClick={() => setModalOpen(true)}>Add App</Button>
        </div>

        <div className="space-y-2">
          {apps.map((app, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg border border-gray-700">
              <div className="flex items-center gap-3">
                {app.icon ? <img src={app.icon} className="w-8 h-8 rounded" /> : <div className="w-8 h-8 bg-gray-700 rounded" />}
                <div>
                  <p className="text-sm font-bold text-white">{app.name}</p>
                  <p className="text-[10px] text-gray-400 truncate max-w-[150px]">{app.deep_link || app.web_link}</p>
                </div>
              </div>
              <button onClick={() => setApps(apps.filter((_, i) => i !== idx))} className="p-2 text-red-500 hover:bg-red-500/20 rounded-lg"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
          {apps.length === 0 && <p className="text-sm text-gray-500 text-center py-4">No apps added yet.</p>}
        </div>
      </Card>

      <Button variant="primary" leftIcon={Save} onClick={handleSave} loading={saving} fullWidth>Save Settings</Button>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Help App">
        <div className="space-y-4">
          <Input label="App Name (e.g. WhatsApp, Messenger)" value={newApp.name} onChange={(e) => setNewApp({ ...newApp, name: e.target.value })} />
          <Input label="Icon URL" value={newApp.icon} onChange={(e) => setNewApp({ ...newApp, icon: e.target.value })} placeholder="https://example.com/icon.png" />
          <Input label="Deep Link (App)" value={newApp.deep_link} onChange={(e) => setNewApp({ ...newApp, deep_link: e.target.value })} placeholder="whatsapp://send?phone=..." />
          <Input label="Web Link (Fallback)" value={newApp.web_link} onChange={(e) => setNewApp({ ...newApp, web_link: e.target.value })} placeholder="https://wa.me/..." />
          
          <div className="flex gap-3 mt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)} fullWidth>Cancel</Button>
            <Button variant="primary" onClick={handleAddApp} fullWidth>Add</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
export default AdminHelpSettings;
