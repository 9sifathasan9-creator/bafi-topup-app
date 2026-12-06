import React, { useState, useEffect, useRef } from 'react';
import { Plus, Edit, Trash2, Upload, X, Clock, Settings } from 'lucide-react';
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

  // টাইটেল এবং শর্ট কন্টেন্ট বাদ দেওয়া হয়েছে
  const defaultForm = { 
    banner_image: '', 
    full_details_image: '', 
    buttons: [], 
    expires_at: '', 
    show_timer: false,
    button_pos: 'bottom',
    button_align: 'center',
    button_size: 'md'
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

  const openAdd = () => { 
    setEditing(null); 
    setForm({ ...defaultForm, expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16) }); 
    setModalOpen(true); 
  };
  
  const openEdit = (notice) => { 
    setEditing(notice); 
    setForm({ 
      ...defaultForm, ...notice,
      banner_image: notice.banner_image || notice.image_url || '',
      expires_at: notice.expires_at ? new Date(notice.expires_at).toISOString().slice(0, 16) : ''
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
    if (!form.banner_image) return notifyError('Banner Image is required');
    setSaving(true);
    
    // পুরনো ডাটাবেস কলামের সাথে কম্প্যাটিবল রাখার জন্য খালি স্ট্রিং পাঠানো হচ্ছে
    const payload = {
      ...form,
      title: 'Notice', 
      content: '',
      image_url: form.banner_image
    };

    try {
      if (editing) { 
        const res = await updateNotice(editing.id, payload); 
        if (!res) throw new Error('Failed to update.');
        notifySuccess('Updated!'); 
      } else { 
        const res = await addNotice(payload); 
        if (!res) throw new Error('Failed to add.');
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
              <img src={notice.banner_image || notice.image_url} alt="notice" className="w-full h-24 object-cover rounded-md mb-2" />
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
          
          {/* ১. ইমেজ সেকশন */}
          <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700">
            <h3 className="text-sm font-bold text-purple-400 mb-3">1. Images (Only Images)</h3>
            <div className="flex gap-2 mb-4">
              <Input label="Banner Image (Required)" value={form.banner_image} onChange={(e) => setForm({ ...form, banner_image: e.target.value })} />
              <Button variant="secondary" className="mt-6" onClick={() => bannerInputRef.current?.click()} loading={uploading === 'banner'} leftIcon={Upload}>Upload</Button>
              <input type="file" accept="image/*" ref={bannerInputRef} onChange={(e) => handleUpload(e, 'banner')} className="hidden" />
            </div>
            <div className="flex gap-2">
              <Input label="Full Details Image" value={form.full_details_image} onChange={(e) => setForm({ ...form, full_details_image: e.target.value })} />
              <Button variant="secondary" className="mt-6" onClick={() => detailsImgInputRef.current?.click()} loading={uploading === 'details'} leftIcon={Upload}>Upload</Button>
              <input type="file" accept="image/*" ref={detailsImgInputRef} onChange={(e) => handleUpload(e, 'details')} className="hidden" />
            </div>
          </div>

          {/* ২. টাইমার সেকশন */}
          <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700">
            <h3 className="text-sm font-bold text-purple-400 mb-3 flex items-center gap-2"><Clock className="w-4 h-4"/> 2. Timer Settings</h3>
            <div className="flex items-center gap-2 mb-3">
              <input type="checkbox" checked={form.show_timer} onChange={(e) => setForm({...form, show_timer: e.target.checked})} className="w-4 h-4 accent-purple-500" />
              <label className="text-sm text-gray-300">Show "Ends in" Countdown Timer</label>
            </div>
            {form.show_timer && (
              <div>
                <label className="block text-sm text-gray-300 mb-1">End Date & Time</label>
                <input type="datetime-local" value={form.expires_at} onChange={(e) => setForm({...form, expires_at: e.target.value})} className="w-full px-3 py-2 bg-gray-900 border border-gray-600 rounded-lg text-sm text-white outline-none" />
              </div>
            )}
          </div>

          {/* ৩. বাটন সেকশন */}
          <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700 space-y-3">
            <h3 className="text-sm font-bold text-purple-400 mb-3 flex items-center gap-2"><Settings className="w-4 h-4"/> 3. Button Settings</h3>
            
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div>
                <label className="block text-xs text-gray-300 mb-1">Position</label>
                <select value={form.button_pos} onChange={(e) => setForm({ ...form, button_pos: e.target.value })} className="w-full px-2 py-1.5 bg-gray-900 border border-gray-600 rounded-lg text-xs text-white outline-none">
                  <option value="top">Top</option>
                  <option value="center">Center</option>
                  <option value="bottom">Bottom</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-300 mb-1">Alignment</label>
                <select value={form.button_align} onChange={(e) => setForm({ ...form, button_align: e.target.value })} className="w-full px-2 py-1.5 bg-gray-900 border border-gray-600 rounded-lg text-xs text-white outline-none">
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-300 mb-1">Size</label>
                <select value={form.button_size} onChange={(e) => setForm({ ...form, button_size: e.target.value })} className="w-full px-2 py-1.5 bg-gray-900 border border-gray-600 rounded-lg text-xs text-white outline-none">
                  <option value="sm">Small</option>
                  <option value="md">Medium</option>
                  <option value="lg">Large</option>
                </select>
              </div>
            </div>

            <div className="flex justify-between items-center mb-2">
              <label className="text-sm text-gray-300 font-bold">Add Buttons</label>
              <Button variant="secondary" size="sm" leftIcon={Plus} onClick={addButton}>Add</Button>
            </div>
            
            {form.buttons.map((btn, idx) => (
              <div key={idx} className="flex flex-col gap-2 mb-3 bg-gray-900 p-3 rounded-lg border border-gray-700 relative">
                <button onClick={() => removeButton(idx)} className="absolute top-2 right-2 text-red-500"><X className="w-4 h-4" /></button>
                <Input placeholder="Button Name (e.g. Enter, Info)" value={btn.name} onChange={(e) => updateButton(idx, 'name', e.target.value)} />
                <Input placeholder="Link (https://...)" value={btn.link} onChange={(e) => updateButton(idx, 'link', e.target.value)} />
                <div className="flex gap-2 items-center">
                    <Input placeholder="Icon URL (Optional)" value={btn.icon} onChange={(e) => updateButton(idx, 'icon', e.target.value)} />
                    <Button variant="secondary" onClick={() => { setActiveBtnIndex(idx); btnIconInputRef.current?.click(); }} loading={uploading === 'btn'}>Upload Icon</Button>
                    <input type="file" accept="image/*" ref={btnIconInputRef} onChange={(e) => handleUpload(e, 'btn', activeBtnIndex)} className="hidden" />
                </div>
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
