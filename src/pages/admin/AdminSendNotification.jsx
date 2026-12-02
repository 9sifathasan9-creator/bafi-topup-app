import React, { useState, useEffect, useRef } from 'react';
import { Send, Image as ImageIcon, User } from 'lucide-react';
import { supabase, uploadImage } from '../../supabaseClient';
import { useNotifications } from '../../hooks/useNotifications';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';

const AdminSendNotification = () => {
  const { notifySuccess, notifyError } = useNotifications();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [form, setForm] = useState({ title: '', message_en: '', message_bn: '', image_url: '' });
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchUsers = async () => {
      const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      setUsers(data || []);
      setLoading(false);
    };
    fetchUsers();
  }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const url = await uploadImage(file, 'notifications');
    if (url) setForm(prev => ({ ...prev, image_url: url }));
    else notifyError('Upload failed');
    setUploading(false);
  };

  const handleSend = async () => {
    if (!form.message_en.trim() && !form.message_bn.trim()) {
      notifyError('Message cannot be empty'); return;
    }
    setSending(true);
    try {
      const msgObj = { en: form.message_en, bn: form.message_bn };
      const { error } = await supabase.from('notifications').insert({
        user_id: selectedUser.id,
        title: form.title || 'Admin Notice',
        message: msgObj,
        image_url: form.image_url,
        is_read: false
      });
      if (error) throw error;
      
      notifySuccess('Notification sent successfully!');
      setModalOpen(false);
      setForm({ title: '', message_en: '', message_bn: '', image_url: '' });
    } catch (err) {
      notifyError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Send className="w-6 h-6" /> Send User Notifications</h1>
        <p className="text-white/70 text-sm">Send custom notifications to individual users.</p>
      </div>

      {loading ? <div className="text-white text-center py-10">Loading...</div> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {users.map(user => (
            <Card key={user.id} variant="gaming" padding="md" className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center overflow-hidden border border-gray-600">
                  {user.avatar_url ? <img src={user.avatar_url} className="w-full h-full object-cover" /> : <User className="w-5 h-5 text-gray-400" />}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{user.full_name || 'User'}</p>
                  <p className="text-xs text-gray-400">{user.email}</p>
                </div>
              </div>
              <Button variant="primary" size="sm" leftIcon={Send} onClick={() => { setSelectedUser(user); setModalOpen(true); }}>Send</Button>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={`Send Notice to ${selectedUser?.full_name || 'User'}`}>
        <div className="space-y-4">
          <Input label="Title (Optional)" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g. Special Offer" />
          
          <div>
            <label className="block text-sm text-gray-300 mb-1">Message (English)</label>
            <textarea value={form.message_en} onChange={e => setForm({...form, message_en: e.target.value})} className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-sm text-white outline-none" rows={3} placeholder="English message..." />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Message (Bangla - বাংলা)</label>
            <textarea value={form.message_bn} onChange={e => setForm({...form, message_bn: e.target.value})} className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-sm text-white outline-none" rows={3} placeholder="বাংলা মেসেজ..." />
          </div>
          
          <div>
            <label className="block text-sm text-gray-300 mb-1">Image (Optional)</label>
            <div className="flex gap-2">
              <Input value={form.image_url} onChange={e => setForm({...form, image_url: e.target.value})} placeholder="Image URL" />
              <Button variant="secondary" onClick={() => fileInputRef.current?.click()} loading={uploading} leftIcon={ImageIcon}>Upload</Button>
              <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
            </div>
            {form.image_url && <img src={form.image_url} className="h-20 mt-2 rounded-lg object-contain" />}
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)} fullWidth>Cancel</Button>
            <Button variant="primary" onClick={handleSend} loading={sending} fullWidth>Send Notice</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
export default AdminSendNotification;
