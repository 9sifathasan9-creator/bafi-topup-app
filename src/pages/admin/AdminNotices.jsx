import React, { useState, useEffect, useRef } from 'react';
import { Plus, Edit, Trash2, Upload, X } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import { getNotices, addNotice, updateNotice, deleteNotice, uploadImage } from '../../supabaseClient';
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
  const [saving, setSaving] = useState(false);

  const defaultForm = { 
    title: '', short_content: '', banner_image: '', banner_title_position: 'inside',
    description: '', full_details_image: '', full_title_position: 'on', button_position: 'under',
    buttons: [] 
  };
  const [form, setForm] = useState(defaultForm);
  const [uploading, setUploading] = useState('');

  const bannerInputRef = useRef(null);
  const detailsImgInputRef = useRef(null);
  const btnIconInputRef = useRef(null);
  const [activeBtnIndex, setActiveBtnIndex] = useState(null);

  const fetchNotices = async () => { 
    setLoading(true); 
    const data = await getNotices(); 
    setNotices(data || []); 
    setLoading(false); 
  };
  
  useEffect(() => { fetchNotices(); }, []);

  const openAdd = () => { setEditing(null); setForm(defaultForm); setModalOpen(true); };
  const openEdit = (notice) => { 
    setEditing(notice); 
    // পুরনো ডাটা থাকলে সেটাও ম্যাপ করে নেওয়া হচ্ছে
    setForm({ 
      ...defaultForm, 
      ...notice,
      short_content: notice.short_content || notice.content || '',
      banner_image: notice.banner_image || notice.image_url || '',
      description: notice.description || notice.content || '',
    }); 
    setModalOpen(true); 
  };

  const handleUpload = async (e, field, index = null) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(field); const url = await uploadImage(file, 'notices');
    if (url) {
      if (field === 'banner') setForm(prev => ({ ...prev, banner_image: url }));
      if (field === 'details') setForm(prev => ({ ...prev, full_details_image: url }));
      if (field === 'btn' && index !== null) {
        const newButtons = [...form.buttons]; newButtons[index].icon = url; setForm(prev => ({ ...prev, buttons: newButtons }));
      }
    } else notifyError('Upload failed');
    setUploading(''); e.target.value = null;
  };

  const addButton = () => { setForm(prev => ({ ...prev, buttons: [...prev.buttons, { name: '', icon: '', link: '' }] })); };
  const updateButton = (index, field, value) => { const newButtons = [...form.buttons]; newButtons[index][field] = value; setForm(prev => ({ ...prev, buttons: newButtons })); };
  const removeButton = (index) => { setForm(prev => ({ ...prev, buttons: prev.buttons.filter((_, i) => i !== index) })); };

  const handleSave = async () => {
    if (!form.title.trim()) return notifyError('Title required');
    setSaving(true);
    
    // পুরনো স্কিমার সাথে কম্প্যাটিবল করার জন্য ফলব্যাক
    const payload = {
      ...form,
      image_url: form.banner_image, 
      content: form.short_content || form.description 
    };

    try {
      if (editing) { 
        const res = await updateNotice(editing.id, payload); 
        if (!res) throw new Error('Failed to update. Database columns missing?');
        notifySuccess('Updated!'); 
      } else { 
        const res = await addNotice(payload); 
        if (!res) throw new Error('Failed to add. Database columns missing?');
        notifySuccess('Added!'); 
      }
      setModalOpen(false); fetchNotices();
    } catch (err) { 
      notifyError(err.message || 'Save failed'); 
    } finally { 
      setSaving(false); 
    }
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
              <p className="text-xs text-gray-300 mb-2 line-clamp-2">{notice.short_content || notice.content}</p>
              <p className="text-[10px] text-gray-400">{new Date(notice.created_at).toLocaleDateString()}</p>
            </div>
            <div className="flex gap-1">
              <button onClick={() => openEdit(notice)} className="p-1.5 text-blue-400 bg-blue-900/20 rounded"><Edit className="w-4 h-4" /></button>
              <button onClick={() => { if(window.confirm('Delete?')) deleteNotice(notice.id).then(()=>fetchNotices()) }} className="p-1.5 text-red-400 bg-red-900/20 rounded"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        </Card>
      ))}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Notice' : 'Add Notice'} size="lg">
        <div className="space-y-6 max-h-[75vh] overflow-y-auto pr-2 pb-4">
          
          <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700">
            <h3 className="text-sm font-bold text-purple-400 mb-3">1. Title Section</h3>
            <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <div className="mt-3">
              <label className="block text-sm text-gray-300 mb-1">Short Content (For Banner)</label>
              <textarea value={form.short_content} onChange={(e) => setForm({ ...form, short_content: e.target.value })} rows={2} className="w-full px-3 py-2 bg-gray-900 border border-gray-600 rounded-lg text-sm text-white outline-none" />
            </div>
          </div>

          <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700">
            <h3 className="text-sm font-bold text-purple-400 mb-3">2. Banner / First View</h3>
            <div className="flex gap-2 mb-3">
              <Input label="Banner Image" value={form.banner_image} onChange={(e) => setForm({ ...form, banner_image: e.target.value })} />
              <Button variant="secondary" className="mt-6" onClick={() => bannerInputRef.current?.click()} loading={uploading === 'banner'} leftIcon={Upload}>Upload</Button>
              <input type="file" accept="image/*" ref={bannerInputRef} onChange={(e) => handleUpload(e, 'banner')} className="hidden" />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Banner Title Position</label>
              <select value={form.banner_title_position} onChange={(e) => setForm({ ...form, banner_title_position: e.target.value })} className="w-full px-3 py-2 bg-gray-900 border border-gray-600 rounded-lg text-sm text-white outline-none">
                <option value="inside">Inside the Image</option>
                <option value="under">Under the Image</option>
              </select>
            </div>
          </div>

          <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700 space-y-3">
            <h3 className="text-sm font-bold text-purple-400 mb-3">3. Full Details Section</h3>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Full Details Text</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} className="w-full px-3 py-2 bg-gray-900 border border-gray-600 rounded-lg text-sm text-white outline-none" />
            </div>
            <div className="flex gap-2">
              <Input label="Details Image" value={form.full_details_image} onChange={(e) => setForm({ ...form, full_details_image: e.target.value })} />
              <Button variant="secondary" className="mt-6" onClick={() => detailsImgInputRef.current?.click()} loading={uploading === 'details'} leftIcon={Upload}>Upload</Button>
              <input type="file" accept="image/*" ref={detailsImgInputRef} onChange={(e) => handleUpload(e, 'details')} className="hidden" />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-300 mb-1">Full Title Position</label>
                <select value={form.full_title_position} onChange={(e) => setForm({ ...form, full_title_position: e.target.value })} className="w-full px-3 py-2 bg-gray-900 border border-gray-600 rounded-lg text-sm text-white outline-none">
                  <option value="inside">Inside Image</option>
                  <option value="on">On the Image</option>
                  <option value="under">Under the Image</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Button Position</label>
                <select value={form.button_position} onChange={(e) => setForm({ ...form, button_position: e.target.value })} className="w-full px-3 py-2 bg-gray-900 border border-gray-600 rounded-lg text-sm text-white outline-none">
                  <option value="inside">Inside Bottom</option>
                  <option value="under">Under the Image</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-700">
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm text-gray-300 font-bold">Action Buttons</label>
                <Button variant="secondary" size="sm" leftIcon={Plus} onClick={addButton}>Add</Button>
              </div>
              {form.buttons.map((btn, idx) => (
                <div key={idx} className="flex flex-col gap-2 mb-3 bg-gray-900 p-3 rounded-lg border border-gray-700 relative">
                  <button onClick={() => removeButton(idx)} className="absolute top-2 right-2 text-red-500"><X className="w-4 h-4" /></button>
                  <Input placeholder="Button Name" value={btn.name} onChange={(e) => updateButton(idx, 'name', e.target.value)} />
                  <Input placeholder="Link (https://...)" value={btn.link} onChange={(e) => updateButton(idx, 'link', e.target.value)} />
                  <div className="flex gap-2 items-center">
                     <Input placeholder="Icon URL" value={btn.icon} onChange={(e) => updateButton(idx, 'icon', e.target.value)} />
                     <Button variant="secondary" onClick={() => { setActiveBtnIndex(idx); btnIconInputRef.current?.click(); }} loading={uploading === 'btn'}>Upload</Button>
                     <input type="file" accept="image/*" ref={btnIconInputRef} onChange={(e) => handleUpload(e, 'btn', activeBtnIndex)} className="hidden" />
                  </div>
                </div>
              ))}
            </div>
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
