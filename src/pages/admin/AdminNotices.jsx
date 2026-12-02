import React, { useState, useEffect, useRef } from 'react';
import { Plus, Edit, Trash2, Image as ImageIcon, Upload } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useNotifications } from '../../hooks/useNotifications';
import { getNotices, addNotice, updateNotice, deleteNotice, uploadImage } from '../../supabaseClient';
import { isValidNoticeData } from '../../utils/validators';
import { formatRelativeTime } from '../../utils/formatters';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import ImageCropper from '../../components/ui/ImageCropper';

const AdminNotices = () => {
  const { t } = useLanguage();
  const { notifySuccess, notifyError } = useNotifications();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', image_url: '' });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState(null);
  const fileInputRef = useRef(null);

  const fetchNotices = async () => {
    setLoading(true); const data = await getNotices(); setNotices(data || []); setLoading(false);
  };

  useEffect(() => { fetchNotices(); }, []);

  const openAdd = () => { setEditing(null); setForm({ title: '', content: '', image_url: '' }); setModalOpen(true); };
  const openEdit = (notice) => { setEditing(notice); setForm({ title: notice.title || '', content: notice.content || '', image_url: notice.image_url || '' }); setModalOpen(true); };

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
    const url = await uploadImage(croppedFile, 'notices');
    if (url) { setForm(prev => ({ ...prev, image_url: url })); notifySuccess('Image uploaded'); }
    else notifyError('Upload failed');
    setUploading(false);
  };

  const handleSave = async () => {
    const validation = isValidNoticeData(form);
    if (!validation.isValid) { notifyError(Object.values(validation.errors)[0]); return; }
    setSaving(true);
    try {
      if (editing) {
        const res = await updateNotice(editing.id, form);
        if (!res) throw new Error('Update failed');
        notifySuccess('Notice updated!');
      } else {
        const res = await addNotice(form);
        if (!res) throw new Error('Insert failed');
        notifySuccess('Notice added!');
      }
      setModalOpen(false); fetchNotices();
    } catch (err) { notifyError(err.message); } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this notice?')) return;
    const success = await deleteNotice(id);
    if (success) { notifySuccess('Deleted'); fetchNotices(); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Manage Notices</h1>
          <p className="text-white/70 text-xs">{notices.length} notices</p>
        </div>
        <Button variant="primary" size="sm" leftIcon={Plus} onClick={openAdd}>Add Notice</Button>
      </div>

      {loading ? <Card variant="gaming" padding="lg" className="text-center text-white">Loading...</Card> : notices.map((notice) => (
        <Card key={notice.id} variant="gaming" padding="md" className="mb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-sm text-white mb-1">{notice.title}</h3>
              <p className="text-xs text-gray-300 mb-2 line-clamp-2">{notice.content}</p>
              {notice.image_url && <img src={notice.image_url} alt="notice" className="w-20 h-20 object-cover rounded-md mb-2" />}
              <p className="text-[10px] text-gray-400">{formatRelativeTime(notice.created_at)}</p>
            </div>
            <div className="flex gap-1">
              <button onClick={() => openEdit(notice)} className="p-1.5 text-blue-400 bg-blue-900/20 rounded"><Edit className="w-4 h-4" /></button>
              <button onClick={() => handleDelete(notice.id)} className="p-1.5 text-red-400 bg-red-900/20 rounded"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        </Card>
      ))}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Notice' : 'Add Notice'}>
        <div className="space-y-4">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={3} placeholder="Content" className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-sm text-white outline-none" />
          
          <div>
            <label className="block text-sm text-gray-300 mb-1">Image (Optional)</label>
            <div className="flex gap-2">
              <Input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="Image URL" />
              <Button variant="secondary" onClick={() => fileInputRef.current?.click()} loading={uploading} leftIcon={Upload}>Upload</Button>
              <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
            </div>
            {form.image_url && <img src={form.image_url} alt="Preview" className="h-20 mt-2 rounded-lg object-cover" />}
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)} fullWidth>Cancel</Button>
            <Button variant="primary" onClick={handleSave} loading={saving} fullWidth>Save</Button>
          </div>
        </div>
      </Modal>
      {cropImageSrc && <ImageCropper imageSrc={cropImageSrc} onCropDone={handleCroppedImage} onCancel={() => setCropImageSrc(null)} />}
    </div>
  );
};
export default AdminNotices;
