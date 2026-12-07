import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Trash2 } from 'lucide-react';
import { getSettings, updateSettings } from '../../supabaseClient';
import { useNotifications } from '../../hooks/useNotifications';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const AdminFooterSettings = () => {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotifications();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // ডিফল্ট ফুটার স্ট্রাকচার
  const defaultFooter = {
    socials: [{ name: 'Facebook', icon: 'f', link: 'https://facebook.com' }],
    sections: [
      { title: 'Quick Links', links: [{ name: 'Home', url: '/' }, { name: 'Games', url: '/games' }] },
      { title: 'Legal', links: [{ name: 'Terms of Service', url: '/terms' }] }
    ]
  };
  
  const [footerData, setFooterData] = useState(defaultFooter);

  useEffect(() => {
    const load = async () => {
      const data = await getSettings();
      if (data && data.footer_config && Object.keys(data.footer_config).length > 0) {
        setFooterData(data.footer_config);
      }
      setLoading(false);
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const res = await updateSettings({ footer_config: footerData });
    if (res) notifySuccess('Footer Settings Saved!');
    else notifyError('Failed to save');
    setSaving(false);
  };

  // --- হেল্পার ফাংশন ---
  const addSocial = () => setFooterData(prev => ({ ...prev, socials: [...prev.socials, { name: '', icon: '', link: '' }] }));
  const updateSocial = (i, f, v) => { const s = [...footerData.socials]; s[i][f] = v; setFooterData(prev => ({...prev, socials: s})); };
  const removeSocial = (i) => setFooterData(prev => ({...prev, socials: prev.socials.filter((_, idx) => idx !== i)}));

  const addSection = () => setFooterData(prev => ({ ...prev, sections: [...prev.sections, { title: 'New Section', links: [] }] }));
  const updateSection = (i, v) => { const s = [...footerData.sections]; s[i].title = v; setFooterData(prev => ({...prev, sections: s})); };
  const removeSection = (i) => setFooterData(prev => ({...prev, sections: prev.sections.filter((_, idx) => idx !== i)}));

  const addLink = (secIndex) => { const s = [...footerData.sections]; s[secIndex].links.push({ name: '', url: '' }); setFooterData(prev => ({...prev, sections: s})); };
  const updateLink = (secIndex, linkIndex, f, v) => { const s = [...footerData.sections]; s[secIndex].links[linkIndex][f] = v; setFooterData(prev => ({...prev, sections: s})); };
  const removeLink = (secIndex, linkIndex) => { const s = [...footerData.sections]; s[secIndex].links = s[secIndex].links.filter((_, i) => i !== linkIndex); setFooterData(prev => ({...prev, sections: s})); };

  if (loading) return <div className="text-white text-center py-10">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <button onClick={() => navigate(-1)} className="text-white/80 hover:text-white flex items-center gap-2 mb-4 font-medium"><ArrowLeft className="w-4 h-4"/> Back</button>
      <h1 className="text-2xl font-bold text-white mb-4">Footer & Page Settings</h1>

      <Card variant="gaming" padding="md" className="space-y-4">
        <div className="flex justify-between items-center border-b border-gray-700 pb-2">
          <h2 className="text-lg font-bold text-white">Social Icons (Top)</h2>
          <Button variant="secondary" size="sm" leftIcon={Plus} onClick={addSocial}>Add</Button>
        </div>
        {footerData.socials.map((s, i) => (
          <div key={i} className="flex gap-2 items-center">
            <Input placeholder="Name (e.g. FB)" value={s.name} onChange={(e) => updateSocial(i, 'name', e.target.value)} />
            <Input placeholder="Icon Text/Emoji" value={s.icon} onChange={(e) => updateSocial(i, 'icon', e.target.value)} />
            <Input placeholder="Link URL" value={s.link} onChange={(e) => updateSocial(i, 'link', e.target.value)} />
            <button onClick={() => removeSocial(i)} className="text-red-500 p-2"><Trash2 className="w-4 h-4"/></button>
          </div>
        ))}
      </Card>

      <Card variant="gaming" padding="md" className="space-y-4">
        <div className="flex justify-between items-center border-b border-gray-700 pb-2">
          <h2 className="text-lg font-bold text-white">Footer Sections & Pages</h2>
          <Button variant="secondary" size="sm" leftIcon={Plus} onClick={addSection}>Add Section</Button>
        </div>
        
        {footerData.sections.map((sec, sIdx) => (
          <div key={sIdx} className="bg-gray-800 p-4 rounded-xl border border-gray-700 mb-3">
            <div className="flex gap-2 items-center mb-3">
              <Input placeholder="Section Title (e.g. Quick Links)" value={sec.title} onChange={(e) => updateSection(sIdx, e.target.value)} />
              <button onClick={() => removeSection(sIdx)} className="text-red-500 p-2"><Trash2 className="w-4 h-4"/></button>
            </div>
            <div className="space-y-2 pl-4 border-l-2 border-purple-500">
              {sec.links.map((lnk, lIdx) => (
                <div key={lIdx} className="flex gap-2 items-center">
                  <Input placeholder="Link Name" value={lnk.name} onChange={(e) => updateLink(sIdx, lIdx, 'name', e.target.value)} />
                  <Input placeholder="URL Path (e.g. /about)" value={lnk.url} onChange={(e) => updateLink(sIdx, lIdx, 'url', e.target.value)} />
                  <button onClick={() => removeLink(sIdx, lIdx)} className="text-red-500 p-2"><Trash2 className="w-4 h-4"/></button>
                </div>
              ))}
              <Button variant="ghost" size="sm" onClick={() => addLink(sIdx)}>+ Add Link</Button>
            </div>
          </div>
        ))}
      </Card>

      <Button variant="primary" leftIcon={Save} onClick={handleSave} loading={saving} fullWidth>Save Footer Settings</Button>
    </div>
  );
};
export default AdminFooterSettings;
