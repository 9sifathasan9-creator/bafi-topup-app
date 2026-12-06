import React, { useState, useEffect, useRef } from 'react';
import { Plus, Edit, Trash2, Upload, X, Clock, Settings, Move } from 'lucide-react';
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
    banner_image: '', 
    full_details_image: '', 
    buttons: [], 
    expires_at: '', 
    show_timer: false,
    button_size: 1
  };
  const [form, setForm] = useState(defaultForm);
  const [uploading, setUploading] = useState('');

  const bannerInputRef = useRef(null);
  const detailsImgInputRef = useRef(null);
  const btnIconInputRef = useRef(null);
  const [activeBtnIndex, setActiveBtnIndex] = useState(null);
  
  // Drag & Drop State
  const [draggingIndex, setDraggingIndex] = useState(null);
  const imageContainerRef = useRef(null);

  const fetchNotices = async () => { setLoading(true); const data = await getNotices(); setNotices(data || []); setLoading(false); };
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
      expires_at: notice.expires_at ? new Date(notice.expires_at).toISOString().slice(0, 16) : '',
      buttons: (notice.buttons || []).map(b => ({ ...b, x: b.x || 50, y: b.y || 50 })) 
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

  const addButton = () => { setForm(prev => ({ ...prev, buttons: [...prev.buttons, { name: '', icon: '', link: '', x: 50, y: 50 }] })); };
  const updateButton = (index, field, value) => { const newButtons = [...form.buttons]; newButtons[index][field] = value; setForm(prev => ({ ...prev, buttons: newButtons })); };
  const removeButton = (index) => { setForm(prev => ({ ...prev, buttons: prev.buttons.filter((_, i) => i !== index) })); };

  // Drag & Drop Logic
  const handleDragStart = (e, index) => {
    e.preventDefault();
    setDraggingIndex(index);
  };

  const handleDragMove = (e) => {
    if (draggingIndex === null || !imageContainerRef.current) return;
    
    // মাউস বা টাচ পজিশন বের করা
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    const rect = imageContainerRef.current.getBoundingClientRect();
    let x = ((clientX - rect.left) / rect.width) * 100;
    let y = ((clientY - rect.top) / rect.height) * 100;

    // স্ক্রিনের বাইরে যেন না যায়
    x = Math.max(5, Math.min(95, x));
    y = Math.max(5, Math.min(95, y));

    const newButtons = [...form.buttons];
    newButtons[draggingIndex].x = x;
    newButtons[draggingIndex].y = y;
    setForm(prev => ({ ...prev, buttons: newButtons }));
  };

  const handleDragEnd = () => { setDraggingIndex(null); };

  const handleSave = async () => {
    if (!form.banner_image) return notifyError('Banner Image is required');
    setSaving(true);
    
    const payload = {
      ...form,
      title: 'Notice', content: 'Click to view details', image_url: form.banner_image
    };

    try {
      if (editing) { 
        const res = await updateNotice(editing.id, payload); 
        if (res?.error) throw new Error(res.error);
        notifySuccess('Updated!'); 
      } else { 
        const res = await addNotice(payload); 
        if (res?.error) throw new Error(res.error);
        notifySuccess('Added!'); 
      }
      setModalOpen(false); fetchNotices();
    } catch (err) { notifyError(err.message || 'Save failed'); } finally { setSaving(false); }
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
            <h3 className="text-sm font-bold text-purple-400 mb-3">1. Images</h3>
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

          <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700 space-y-3">
            <h3 className="text-sm font-bold text-purple-400 mb-3 flex items-center gap-2"><Settings className="w-4 h-4"/> 3. Interactive Button Setup</h3>
            <p className="text-xs text-gray-400 mb-2">Drag buttons on the image to position them. Use the slider to resize.</p>

            {form.full_details_image || form.banner_image ? (
              <div 
                className="relative w-full border-2 border-dashed border-gray-600 rounded-lg overflow-hidden touch-none mb-4 bg-black/50"
                ref={imageContainerRef}
                onMouseMove={handleDragMove}
                onMouseUp={handleDragEnd}
                onMouseLeave={handleDragEnd}
                onTouchMove={handleDragMove}
                onTouchEnd={handleDragEnd}
              >
                <img src={form.full_details_image || form.banner_image} alt="Preview" className="w-full h-auto max-h-[300px] object-contain pointer-events-none" />
                
                {/* Render Draggable Buttons */}
                {form.buttons.map((btn, idx) => (
                  <div
                    key={idx}
                    onMouseDown={(e) => handleDragStart(e, idx)}
                    onTouchStart={(e) => handleDragStart(e, idx)}
                    style={{ 
                      position: 'absolute', 
                      left: `${btn.x}%`, 
                      top: `${btn.y}%`, 
                      transform: 'translate(-50%, -50%)',
                      cursor: 'grab',
                      touchAction: 'none',
                      zIndex: draggingIndex === idx ? 50 : 10
                    }}
                    className={`px-4 py-2 bg-white text-purple-700 font-bold text-sm rounded-xl shadow-xl flex items-center gap-2 border-2 ${draggingIndex === idx ? 'border-purple-500 scale-105' : 'border-transparent'}`}
                  >
                    <Move className="w-3 h-3 text-gray-400" />
                    {btn.name || 'Button'}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-gray-500 text-sm border-2 border-dashed border-gray-700 rounded-lg">Upload an image above to preview and place buttons.</div>
            )}

            {form.buttons.map((btn, idx) => (
              <div key={idx} className="flex flex-col gap-2 mb-3 bg-gray-900 p-3 rounded-lg border border-gray-700 relative">
                <button onClick={() => removeButton(idx)} className="absolute top-2 right-2 text-red-500"><X className="w-4 h-4" /></button>
                <Input placeholder="Button Name (e.g. Enter)" value={btn.name} onChange={(e) => updateButton(idx, 'name', e.target.value)} />
                <Input placeholder="Link (https://...)" value={btn.link} onChange={(e) => updateButton(idx, 'link', e.target.value)} />
                <div className="flex gap-2 items-center mb-1">
                    <Input placeholder="Icon URL (Optional)" value={btn.icon} onChange={(e) => updateButton(idx, 'icon', e.target.value)} />
                    <Button variant="secondary" onClick={() => { setActiveBtnIndex(idx); btnIconInputRef.current?.click(); }} loading={uploading === 'btn'}>Upload Icon</Button>
                    <input type="file" accept="image/*" ref={btnIconInputRef} onChange={(e) => handleUpload(e, 'btn', activeBtnIndex)} className="hidden" />
                </div>
              </div>
            ))}
            
            <div className="flex justify-between items-center mt-2">
              <label className="text-sm text-gray-300 font-bold">Add Buttons</label>
              <Button variant="secondary" size="sm" leftIcon={Plus} onClick={addButton}>Add</Button>
            </div>

            <div className="mt-4">
              <label className="block text-sm text-gray-300 mb-1">Button Size (Global Scale)</label>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-500">Small</span>
                <input type="range" min="0.5" max="2.0" step="0.1" value={form.button_size} onChange={(e) => setForm({...form, button_size: parseFloat(e.target.value)})} className="flex-1 accent-purple-500" />
                <span className="text-xs text-gray-500">Large</span>
              </div>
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
