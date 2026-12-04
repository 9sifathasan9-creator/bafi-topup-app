import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Trash2, Link as LinkIcon, Edit, Copy } from 'lucide-react';
import { getSettings, updateSettings, uploadImage, doCopy } from '../../supabaseClient';
import { useNotifications } from '../../hooks/useNotifications';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import ImageCropper from '../../components/ui/ImageCropper';

const AdminHelpSettings = () => {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotifications();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apps, setApps] = useState([]);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [newApp, setNewApp] = useState({ name: '', icon: '', deep_link: '', web_link: '' });
  
  const [cropImageSrc, setCropImageSrc] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      const data = await getSettings();
      if (data && data.help_apps) setApps(data.help_apps);
      setLoading(false);
    };
    load();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCropImageSrc(reader.result);
    reader.readAsDataURL(file);
    e.target.value = null;
  };

  const handleCroppedImage = async (croppedFile) => {
    setCropImageSrc(null);
    setUploading(true);
    const url = await uploadImage(croppedFile, 'help-icons');
    if (url) { setNewApp(prev => ({ ...prev, icon: url })); notifySuccess('Icon uploaded!'); }
    else notifyError('Upload failed');
    setUploading(false);
  };

  const openEdit = (app, index) => {
    setNewApp(app);
    setEditingIndex(index);
    setModalOpen(true);
  };

  const openAdd = () => {
    setNewApp({ name: '', icon: '', deep_link: '', web_link: '' });
    setEditingIndex(null);
    setModalOpen(true);
  };

  const handleSaveApp = () => {
    if (!newApp.name.trim()) return notifyError('App name required');
    
    if (editingIndex !== null) {
      const updated = [...apps];
      updated[editingIndex] = newApp;
      setApps(updated);
    } else {
      setApps([...apps, newApp]);
    }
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
          <Button variant="primary" size="sm" leftIcon={Plus} onClick={openAdd}>Add App</Button>
        </div>

        <div className="space-y-2">
          {apps.map((app, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg border border-gray-700 group">
              <div className="flex items-center gap-3">
                {app.icon ? <img src={app.icon} className="w-9 h-9 rounded-full object-cover bg-white" /> : <div className="w-9 h-9 bg-gray-700 rounded-full" />}
                <div>
                  <p className="text-sm font-bold text-white">{app.name}</p>
                  <p className="text-[10px] text-gray-400 truncate max-w-[120px]">{app.web_link || app.deep_link}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition">
                <button onClick={() => doCopy(app.web_link || app.deep_link)} className="p-2 text-blue-400 hover:bg-blue-500/20 rounded-lg" title="Copy Link"><Copy className="w-4 h-4" /></button>
                <button onClick={() => openEdit(app, idx)} className="p-2 text-yellow-400 hover:bg-yellow-500/20 rounded-lg" title="Edit"><Edit className="w-4 h-4" /></button>
                <button onClick={() => setApps(apps.filter((_, i) => i !== idx))} className="p-2 text-red-500 hover:bg-red-500/20 rounded-lg" title="Delete"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
          {apps.length === 0 && <p className="text-sm text-gray-500 text-center py-4">No apps added yet.</p>}
        </div>
      </Card>

      <Button variant="primary" leftIcon={Save} onClick={handleSave} loading={saving} fullWidth>Save Settings</Button>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingIndex !== null ? 'Edit App' : 'Add Help App'}>
        <div className="space-y-4">
          <Input label="App Name (e.g. WhatsApp)" value={newApp.name} onChange={(e) => setNewApp({ ...newApp, name: e.target.value })} />
          
          <div>
            <label className="block text-sm text-gray-300 mb-1">App Icon (Circular)</label>
            <div className="flex items-center gap-3">
              {newApp.icon ? <img src={newApp.icon} className="w-12 h-12 rounded-full object-cover border-2 border-gray-600" /> : <div className="w-12 h-12 rounded-full bg-gray-800 border-2 border-gray-600" />}
              <Button variant="secondary" onClick={() => fileInputRef.current?.click()} loading={uploading}>Upload & Crop</Button>
              <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
            </div>
          </div>

          <Input label="Deep Link (Opens App directly)" value={newApp.deep_link} onChange={(e) => setNewApp({ ...newApp, deep_link: e.target.value })} placeholder="whatsapp://send?phone=88017..." />
          <Input label="Web Link (Fallback)" value={newApp.web_link} onChange={(e) => setNewApp({ ...newApp, web_link: e.target.value })} placeholder="https://wa.me/88017..." />
          
          <div className="flex gap-3 mt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)} fullWidth>Cancel</Button>
            <Button variant="primary" onClick={handleSaveApp} fullWidth>Save</Button>
          </div>
        </div>
      </Modal>

      {cropImageSrc && <ImageCropper imageSrc={cropImageSrc} onCropDone={handleCroppedImage} onCancel={() => setCropImageSrc(null)} />}
    </div>
  );
};
export default AdminHelpSettings;
