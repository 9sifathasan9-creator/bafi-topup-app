import React, { useState, useEffect, useRef } from 'react';
import { Plus, Edit, Trash2, Upload, Link as LinkIcon, X } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import { getNotices, addNotice, updateNotice, deleteNotice, uploadImage } from '../../supabaseClient';
import { formatRelativeTime } from '../../utils/formatters';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';

const AdminNotices = () => {
  const { notifySuccess, notifyError } = useNotifications();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', image_url: '', description: '', buttons: [] });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const fetchNotices = async () => { setLoading(true); const data = await getNotices(); setNotices(data || []); setLoading(false); };
  useEffect(() => { fetchNotices(); }, []);

  const openAdd = () => { setEditing(null); setForm({ title: '', content: '', image_url: '', description: '', buttons: [] }); setModalOpen(true); };
  const openEdit = (notice) => { setEditing(notice); setForm({ title: notice.title || '', content: notice.content || '', image_url: notice.image_url || '', description: notice.description || '', buttons: notice.buttons || [] }); setModalOpen(true); };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true); const url = await uploadImage(file, 'notices');
    if (url) setForm(prev => ({ ...prev, image_url: url })); else notifyError('Upload failed');
    setUploading(false);
  };

  const addButton = () => { setForm(prev => ({ ...prev, buttons: [...prev.buttons, { label: '', link: '' }] })); };
  const updateButton = (index, field, value) => {
    const newButtons = [...form.buttons]; newButtons[index][field] = value; setForm(prev => ({ ...prev, buttons: newButtons }));
  };
  const removeButton = (index) => { setForm(prev => ({ ...prev, buttons: prev.buttons.filter((_, i) => i !== index) })); };

  const handleSave = async () => {
    if (!form.title.trim()) return notifyError('Title required');
    setSaving(true);
    try {
      if (editing) { const res = await updateNotice(editing.id, form); if (!res) throw new Error('Failed'); notifySuccess('Updated!'); }
      else { const res = await addNotice(form); if (!res) throw new Error('Failed'); notifySuccess('Added!'); }
      setModalOpen(false); fetchNotices();
    } catch (err) { notifyError(err.message); } finally { setSaving(false); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-xl font-bold text-white">Manage Notice Board</h1></div>
        <Button variant="primary" size="sm" leftIcon={Plus} onClick={openAdd}>Add Notice</Button>
      </div>
      {loading ? <Card variant="gaming" padding="lg" className="text-center text-white">Loading...</Card> : notices.map((notice) => (
        <Card key={notice.id} variant="gaming" padding="md" className="mb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-sm text-white mb-1">{notice.title}</h3>
              <p className="text-xs text-gray-300 mb-2 line-clamp-2">{notice.content}</p>
              {notice.image_url && <img src={notice.image_url} alt="notice" className="w-full h-32 object-cover rounded-md mb-2" />}
              <p className="text-[10px] text-gray-400">{formatRelativeTime(notice.created_at)}</p>
            </div>
            <div className="flex gap-1">
              <button onClick={() => openEdit(notice)} className="p-1.5 text-blue-400 bg-blue-900/20 rounded"><Edit className="w-4 h-4" /></button>
              <button onClick={() => { if(window.confirm('Delete?')) deleteNotice(notice.id).then(()=>fetchNotices()) }} className="p-1.5 text-red-400 bg-red-900/20 rounded"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        </Card>
      ))}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Notice' : 'Add Notice'} size="lg">
        <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-2">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={3} placeholder="Short Content" className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-sm text-white outline-none" />
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} placeholder="Full Details (eFootball style)" className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-sm text-white outline-none" />
          
          <div>
            <label className="block text-sm text-gray-300 mb-1">Banner Image</label>
            <div className="flex gap-2">
              <Input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="Image URL" />
              <Button variant="secondary" onClick={() => fileInputRef.current?.click()} loading={uploading} leftIcon={Upload}>Upload</Button>
              <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
            </div>
          </div>

          <div className="border-t border-gray-700 pt-3">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm text-gray-300 font-bold">Custom Action Buttons</label>
              <Button variant="secondary" size="sm" leftIcon={Plus} onClick={addButton}>Add Button</Button>
            </div>
            {form.buttons.map((btn, idx) => (
              <div key={idx} className="flex gap-2 items-center mb-2 bg-gray-800 p-2 rounded-lg">
                <Input placeholder="Label (e.g. Join Now)" value={btn.label} onChange={(e) => updateButton(idx, 'label', e.target.value)} />
                <Input placeholder="Link (https://...)" value={btn.link} onChange={(e) => updateButton(idx, 'link', e.target.value)} />
                <button onClick={() => removeButton(idx)} className="p-2 text-red-500 hover:bg-red-500/20 rounded-lg"><X className="w-4 h-4" /></button>
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-700">
            <Button variant="secondary" onClick={() => setModalOpen(false)} fullWidth>Cancel</Button>
            <Button variant="primary" onClick={handleSave} loading={saving} fullWidth>Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
export default AdminNotices;
