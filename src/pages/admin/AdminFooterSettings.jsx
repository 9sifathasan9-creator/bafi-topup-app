import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Trash2, Upload, Link as LinkIcon } from 'lucide-react';
import { getSettings, updateSettings, uploadImage } from '../../supabaseClient';
import { useNotifications } from '../../hooks/useNotifications';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const AdminFooterSettings = () => {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotifications();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');
  
  const [form, setForm] = useState({
    quick_links: [], legal_links: [], contact_info: { EMAIL: '', PHONE: '', ADDRESS: '' }, social_links: []
  });

  const fileInputRef = useRef(null);
  const [activeSocialIndex, setActiveSocialIndex] = useState(null);

  useEffect(() => {
    const load = async () => {
      const data = await getSettings();
      if (data?.footer_settings && Object.keys(data.footer_settings).length > 0) {
        setForm(data.footer_settings);
      } else {
        // ডিফল্ট ডাটা
        setForm({
          quick_links: [
            { label: 'Home', url: '/' }, { label: 'Games', url: '/games' },
            { label: 'About Us', url: '/about' }, { label: 'Contact Us', url: '/contact' }, { label: 'FAQ', url: '/faq' }
          ],
          legal_links: [
            { label: 'Terms of Service', url: '/terms' }, { label: 'Privacy Policy', url: '/privacy' },
            { label: 'Refund Policy', url: '/refund' }, { label: 'Support', url: '/support' }
          ],
          contact_info: { EMAIL: 'admin@bafi.gd', PHONE: '+8801700000000', ADDRESS: 'Dhaka, Bangladesh' },
          social_links: [
            { icon: 'facebook', url: 'https://facebook.com' }, { icon: 'telegram', url: 'https://t.me/bafigaming' }
          ]
        });
      }
      setLoading(false);
    };
    load();
  }, []);

  const handleSocialImageUpload = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading('social'); const url = await uploadImage(file, 'socials');
    if (url) {
      const newSocials = [...form.social_links];
      newSocials[activeSocialIndex].icon_url = url;
      setForm(prev => ({ ...prev, social_links: newSocials }));
    } else notifyError('Upload failed');
    setUploading(''); e.target.value = null;
  };

  const updateArrayItem = (arrayName, index, field, value) => {
    const newArray = [...form[arrayName]];
    newArray[index][field] = value;
    setForm(prev => ({ ...prev, [arrayName]: newArray }));
  };

  const removeArrayItem = (arrayName, index) => {
    setForm(prev => ({ ...prev, [arrayName]: prev[arrayName].filter((_, i) => i !== index) }));
  };

  const addArrayItem = (arrayName, defaultObj) => {
    setForm(prev => ({ ...prev, [arrayName]: [...(prev[arrayName] || []), defaultObj] }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await updateSettings({ footer_settings: form });
      if (res) notifySuccess('Footer Settings Saved!');
      else notifyError('Failed to save settings.');
    } catch (err) { notifyError(err.message); } finally { setSaving(false); }
  };

  if (loading) return <div className="text-white text-center py-10">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition"><ArrowLeft className="w-5 h-5" /></button>
        <h1 className="text-2xl font-bold text-white">Footer Settings</h1>
      </div>

      <Card variant="gaming" padding="md" className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">Contact Info</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input label="Email" value={form.contact_info?.EMAIL} onChange={e => setForm({...form, contact_info: {...form.contact_info, EMAIL: e.target.value}})} />
          <Input label="Phone" value={form.contact_info?.PHONE} onChange={e => setForm({...form, contact_info: {...form.contact_info, PHONE: e.target.value}})} />
          <Input label="Address" value={form.contact_info?.ADDRESS} onChange={e => setForm({...form, contact_info: {...form.contact_info, ADDRESS: e.target.value}})} />
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card variant="gaming" padding="md" className="space-y-4">
          <div className="flex justify-between items-center"><h2 className="text-lg font-bold text-white">Quick Links</h2><Button size="sm" variant="secondary" leftIcon={Plus} onClick={() => addArrayItem('quick_links', { label: '', url: '' })}>Add</Button></div>
          {form.quick_links?.map((link, i) => (
            <div key={i} className="flex gap-2 items-center bg-gray-800 p-2 rounded-lg">
              <Input placeholder="Label" value={link.label} onChange={e => updateArrayItem('quick_links', i, 'label', e.target.value)} />
              <Input placeholder="URL" value={link.url} onChange={e => updateArrayItem('quick_links', i, 'url', e.target.value)} />
              <button onClick={() => removeArrayItem('quick_links', i)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </Card>

        <Card variant="gaming" padding="md" className="space-y-4">
          <div className="flex justify-between items-center"><h2 className="text-lg font-bold text-white">Legal Links</h2><Button size="sm" variant="secondary" leftIcon={Plus} onClick={() => addArrayItem('legal_links', { label: '', url: '' })}>Add</Button></div>
          {form.legal_links?.map((link, i) => (
            <div key={i} className="flex gap-2 items-center bg-gray-800 p-2 rounded-lg">
              <Input placeholder="Label" value={link.label} onChange={e => updateArrayItem('legal_links', i, 'label', e.target.value)} />
              <Input placeholder="URL" value={link.url} onChange={e => updateArrayItem('legal_links', i, 'url', e.target.value)} />
              <button onClick={() => removeArrayItem('legal_links', i)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </Card>
      </div>

      <Card variant="gaming" padding="md" className="space-y-4">
        <div className="flex justify-between items-center"><h2 className="text-lg font-bold text-white">Social Icons</h2><Button size="sm" variant="secondary" leftIcon={Plus} onClick={() => addArrayItem('social_links', { icon: 'link', url: '', icon_url: '' })}>Add</Button></div>
        {form.social_links?.map((social, i) => (
          <div key={i} className="flex flex-col md:flex-row gap-2 items-center bg-gray-800 p-3 rounded-lg">
            <div className="w-10 h-10 rounded-lg bg-gray-700 flex items-center justify-center overflow-hidden">
               {social.icon_url ? <img src={social.icon_url} className="w-full h-full object-cover" /> : <LinkIcon className="w-4 h-4 text-gray-400" />}
            </div>
            <Input placeholder="Name (facebook, youtube, etc)" value={social.icon} onChange={e => updateArrayItem('social_links', i, 'icon', e.target.value)} />
            <Input placeholder="URL" value={social.url} onChange={e => updateArrayItem('social_links', i, 'url', e.target.value)} />
            <Button variant="secondary" onClick={() => { setActiveSocialIndex(i); fileInputRef.current?.click(); }} loading={uploading === 'social'}>Upload</Button>
            <button onClick={() => removeArrayItem('social_links', i)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleSocialImageUpload} className="hidden" />
      </Card>

      <Button variant="primary" leftIcon={Save} onClick={handleSave} loading={saving} fullWidth>Save Footer Settings</Button>
    </div>
  );
};
export default AdminFooterSettings;
